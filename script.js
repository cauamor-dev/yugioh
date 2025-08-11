// Classe para representar uma carta
class Card {
    constructor(name, type, attribute, level, atk, def, description, image = null) {
        this.name = name;
        this.type = type; // 'monster', 'spell', 'trap'
        this.attribute = attribute; // 'fire', 'water', 'earth', 'wind', 'light', 'dark', 'divine'
        this.level = level;
        this.atk = atk;
        this.def = def;
        this.description = description;
        this.image = image;
        this.id = Math.random().toString(36).substr(2, 9);
    }
}

// Classe para representar um jogador
class Player {
    constructor(name, isOpponent = false) {
        this.name = name;
        this.isOpponent = isOpponent;
        this.lifePoints = 8000;
        this.deck = [];
        this.hand = [];
        this.field = {
            monsters: new Array(5).fill(null),
            spells: new Array(5).fill(null),
            traps: new Array(5).fill(null)
        };
        this.graveyard = [];
    }

    drawCard() {
        if (this.deck.length > 0) {
            const card = this.deck.pop();
            this.hand.push(card);
            return card;
        }
        return null;
    }

    playCard(cardIndex, zoneType, zoneIndex) {
        if (cardIndex >= 0 && cardIndex < this.hand.length) {
            const card = this.hand.splice(cardIndex, 1)[0];
            
            if (zoneType === 'monster' && this.field.monsters[zoneIndex] === null) {
                this.field.monsters[zoneIndex] = card;
                return true;
            } else if (zoneType === 'spell' && this.field.spells[zoneIndex] === null) {
                this.field.spells[zoneIndex] = card;
                return true;
            } else if (zoneType === 'trap' && this.field.traps[zoneIndex] === null) {
                this.field.traps[zoneIndex] = card;
                return true;
            }
            
            // Se não conseguiu jogar, devolve a carta para a mão
            this.hand.push(card);
            return false;
        }
        return false;
    }

    takeDamage(amount) {
        this.lifePoints = Math.max(0, this.lifePoints - amount);
        return this.lifePoints <= 0;
    }

    heal(amount) {
        this.lifePoints = Math.min(8000, this.lifePoints + amount);
    }
}

// Classe principal do jogo
class YuGiOhGame {
    constructor() {
        this.player = new Player('Jogador', false);
        this.opponent = new Player('Oponente', true);
        this.currentTurn = 1;
        this.currentPhase = 'draw';
        this.isPlayerTurn = true;
        this.gameOver = false;
        
        this.phases = ['draw', 'standby', 'main1', 'battle', 'main2', 'end'];
        this.currentPhaseIndex = 0;
        
        this.initializeGame();
        this.setupEventListeners();
    }

    // Inicializa o jogo
    initializeGame() {
        this.createDeck();
        this.shuffleDeck(this.player.deck);
        this.shuffleDeck(this.opponent.deck);
        
        // Distribui 5 cartas iniciais
        for (let i = 0; i < 5; i++) {
            this.player.drawCard();
            this.opponent.drawCard();
        }
        
        this.updateUI();
    }

    // Cria o deck com cartas
    createDeck() {
        const cards = [
            // Monstros
            new Card('Dragão Branco de Olhos Azuis', 'monster', 'light', 8, 3000, 2500, 'Um dragão lendário com olhos azuis.'),
            new Card('Mago Negro', 'monster', 'dark', 7, 2500, 2100, 'O mago mais poderoso em termos de ataque e defesa.'),
            new Card('Kuriboh', 'monster', 'dark', 1, 300, 200, 'Um pequeno demônio peludo que protege seu mestre.'),
            new Card('Guerreiro Gaia', 'monster', 'earth', 7, 2300, 2100, 'Um guerreiro que cavalga um cavalo.'),
            new Card('Dragão Vermelho Arquidemônio', 'monster', 'dark', 7, 2400, 2000, 'Um dragão vermelho que vive no submundo.'),
            new Card('Sangan', 'monster', 'dark', 3, 1000, 600, 'Um demônio pequeno mas inteligente.'),
            new Card('Harpie Lady', 'monster', 'wind', 4, 1300, 1400, 'Uma guerreira alada com garras afiadas.'),
            new Card('Gigante de Pedra', 'monster', 'earth', 3, 1200, 1000, 'Um gigante feito de pedra.'),
            new Card('Dragão de Metal', 'monster', 'wind', 6, 1850, 1700, 'Um dragão mecânico.'),
            new Card('Mago do Caos', 'monster', 'dark', 7, 2350, 2200, 'Um mago que controla o caos.'),
            
            // Magias
            new Card('Raio', 'spell', 'spell', 0, 0, 0, 'Destrói um monstro no campo.'),
            new Card('Seta do Raio', 'spell', 'spell', 0, 0, 0, 'Destrói um monstro no campo.'),
            new Card('Polimerização', 'spell', 'spell', 0, 0, 0, 'Funde dois monstros para criar um mais poderoso.'),
            new Card('Cálice do Mundo', 'spell', 'spell', 0, 0, 0, 'Aumenta o ATK de um monstro em 500.'),
            new Card('Selo do Orichalcos', 'spell', 'spell', 0, 0, 0, 'Aumenta o ATK de todos os monstros em 500.'),
            new Card('Campo de Força', 'spell', 'spell', 0, 0, 0, 'Protege monstros de efeitos de destruição.'),
            new Card('Livro da Lua', 'spell', 'spell', 0, 0, 0, 'Coloca um monstro em posição de defesa.'),
            new Card('Mudança de Posição', 'spell', 'spell', 0, 0, 0, 'Muda a posição de um monstro.'),
            new Card('Selo da Antiga Ordem', 'spell', 'spell', 0, 0, 0, 'Impede a ativação de magias.'),
            new Card('Círculo Mágico', 'spell', 'spell', 0, 0, 0, 'Permite invocar um monstro da mão.'),
            
            // Armadilhas
            new Card('Buraco Armadilha', 'trap', 'trap', 0, 0, 0, 'Destrói um monstro quando ele ataca.'),
            new Card('Espelho de Duelo', 'trap', 'trap', 0, 0, 0, 'Reflete o ataque de volta para o atacante.'),
            new Card('Cilindro Explosivo', 'trap', 'trap', 0, 0, 0, 'Inflige dano igual ao ATK do monstro atacante.'),
            new Card('Barreira de Energia', 'trap', 'trap', 0, 0, 0, 'Reduz o dano de batalha pela metade.'),
            new Card('Selo da Destruição', 'trap', 'trap', 0, 0, 0, 'Destrói todos os monstros no campo.'),
            new Card('Armadilha de Poço', 'trap', 'trap', 0, 0, 0, 'Destrói um monstro quando ele é invocado.'),
            new Card('Cilindro de Dano', 'trap', 'trap', 0, 0, 0, 'Inflige dano igual ao ATK do monstro atacante.'),
            new Card('Barreira de Fogo', 'trap', 'trap', 0, 0, 0, 'Inflige 1000 de dano quando ativada.'),
            new Card('Selo da Vida', 'trap', 'trap', 0, 0, 0, 'Impede a ativação de armadilhas.'),
            new Card('Armadilha de Gelo', 'trap', 'trap', 0, 0, 0, 'Congela um monstro por um turno.')
        ];
        
        // Adiciona as cartas ao deck de cada jogador
        this.player.deck = [...cards];
        this.opponent.deck = [...cards];
    }

    // Embaralha o deck
    shuffleDeck(deck) {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
    }

    // Configura os event listeners
    setupEventListeners() {
        document.getElementById('drawCard').addEventListener('click', () => this.drawCard());
        document.getElementById('endPhase').addEventListener('click', () => this.endPhase());
        document.getElementById('endTurn').addEventListener('click', () => this.endTurn());
        document.getElementById('surrender').addEventListener('click', () => this.surrender());
        document.getElementById('newGame').addEventListener('click', () => this.newGame());
        
        // Fecha modais
        document.querySelectorAll('.close').forEach(close => {
            close.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });
        
        // Fecha modal ao clicar fora
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    // Compra uma carta
    drawCard() {
        if (this.gameOver || !this.isPlayerTurn || this.currentPhase !== 'draw') {
            return;
        }
        
        const card = this.player.drawCard();
        if (card) {
            this.updateUI();
            this.showMessage(`Você comprou: ${card.name}`);
            this.endPhase();
        } else {
            this.gameOver = true;
            this.showGameOver('Derrota!', 'Você não tem mais cartas no deck!');
        }
    }

    // Finaliza a fase atual
    endPhase() {
        if (this.gameOver || !this.isPlayerTurn) {
            return;
        }
        
        this.currentPhaseIndex = (this.currentPhaseIndex + 1) % this.phases.length;
        this.currentPhase = this.phases[this.currentPhaseIndex];
        
        if (this.currentPhase === 'end') {
            this.endTurn();
        } else {
            this.updateUI();
            this.showMessage(`Fase: ${this.currentPhase}`);
        }
    }

    // Finaliza o turno
    endTurn() {
        if (this.gameOver) {
            return;
        }
        
        this.isPlayerTurn = !this.isPlayerTurn;
        this.currentPhaseIndex = 0;
        this.currentPhase = this.phases[0];
        
        if (this.isPlayerTurn) {
            this.currentTurn++;
            this.showMessage('Seu turno!');
        } else {
            this.showMessage('Turno do oponente!');
            this.opponentTurn();
        }
        
        this.updateUI();
    }

    // Turno do oponente (IA simples)
    opponentTurn() {
        setTimeout(() => {
            if (this.gameOver) return;
            
            // Compra uma carta
            const drawnCard = this.opponent.drawCard();
            if (drawnCard) {
                this.showMessage(`Oponente comprou uma carta`);
            }
            
            // Joga uma carta se possível
            if (this.opponent.hand.length > 0) {
                const randomCardIndex = Math.floor(Math.random() * this.opponent.hand.length);
                const card = this.opponent.hand[randomCardIndex];
                
                if (card.type === 'monster') {
                    // Tenta jogar em uma zona de monstro vazia
                    for (let i = 0; i < 5; i++) {
                        if (this.opponent.field.monsters[i] === null) {
                            this.opponent.playCard(randomCardIndex, 'monster', i);
                            this.showMessage(`Oponente invocou ${card.name}`);
                            break;
                        }
                    }
                } else if (card.type === 'spell') {
                    // Tenta jogar em uma zona de magia vazia
                    for (let i = 0; i < 5; i++) {
                        if (this.opponent.field.spells[i] === null) {
                            this.opponent.playCard(randomCardIndex, 'spell', i);
                            this.showMessage(`Oponente ativou ${card.name}`);
                            break;
                        }
                    }
                } else if (card.type === 'trap') {
                    // Tenta jogar em uma zona de armadilha vazia
                    for (let i = 0; i < 5; i++) {
                        if (this.opponent.field.traps[i] === null) {
                            this.opponent.playCard(randomCardIndex, 'trap', i);
                            this.showMessage(`Oponente colocou ${card.name}`);
                            break;
                        }
                    }
                }
            }
            
            // Finaliza o turno
            setTimeout(() => {
                if (!this.gameOver) {
                    this.endTurn();
                }
            }, 1000);
            
        }, 1000);
    }

    // Desistir
    surrender() {
        this.gameOver = true;
        this.showGameOver('Derrota!', 'Você desistiu do duelo!');
    }

    // Novo jogo
    newGame() {
        location.reload();
    }

    // Mostra mensagem
    showMessage(message) {
        console.log(message);
        // Aqui você pode implementar um sistema de notificações visuais
    }

    // Mostra modal de fim de jogo
    showGameOver(title, message) {
        document.getElementById('gameOverTitle').textContent = title;
        document.getElementById('gameOverMessage').textContent = message;
        document.getElementById('gameOverModal').style.display = 'block';
    }

    // Atualiza a interface do usuário
    updateUI() {
        // Atualiza informações do jogo
        document.getElementById('turnNumber').textContent = this.currentTurn;
        document.getElementById('currentPhase').textContent = this.currentPhase;
        
        // Atualiza pontos de vida
        document.getElementById('playerLP').textContent = this.player.lifePoints;
        document.getElementById('opponentLP').textContent = this.opponent.lifePoints;
        
        // Atualiza contadores de deck
        document.getElementById('playerDeckCount').textContent = this.player.deck.length;
        document.getElementById('opponentDeckCount').textContent = this.opponent.deck.length;
        
        // Atualiza mãos
        this.updateHand(this.player.hand, 'playerHand', false);
        this.updateHand(this.opponent.hand, 'opponentHand', true);
        
        // Atualiza campos
        this.updateField(this.player.field, 'player');
        this.updateField(this.opponent.field, 'opponent');
        
        // Atualiza controles
        this.updateControls();
    }

    // Atualiza a mão de um jogador
    updateHand(hand, handElementId, isOpponent) {
        const handElement = document.getElementById(handElementId);
        handElement.innerHTML = '';
        
        hand.forEach((card, index) => {
            const cardElement = this.createCardElement(card, isOpponent);
            cardElement.addEventListener('click', () => this.onCardClick(card, index, isOpponent));
            handElement.appendChild(cardElement);
        });
    }

    // Atualiza o campo de um jogador
    updateField(field, playerType) {
        // Atualiza zonas de monstros
        for (let i = 0; i < 5; i++) {
            const zoneElement = document.querySelector(`[data-zone="${playerType}-${i + 1}"]`);
            zoneElement.innerHTML = '';
            zoneElement.classList.remove('occupied');
            
            if (field.monsters[i]) {
                const cardElement = this.createCardElement(field.monsters[i], playerType === 'opponent');
                zoneElement.appendChild(cardElement);
                zoneElement.classList.add('occupied');
            }
        }
        
        // Atualiza zonas de magias
        for (let i = 0; i < 5; i++) {
            const zoneElement = document.querySelector(`[data-zone="${playerType}-s${i + 1}"]`);
            zoneElement.innerHTML = '';
            zoneElement.classList.remove('occupied');
            
            if (field.spells[i]) {
                const cardElement = this.createCardElement(field.spells[i], playerType === 'opponent');
                zoneElement.appendChild(cardElement);
                zoneElement.classList.add('occupied');
            }
        }
        
        // Atualiza zonas de armadilhas
        for (let i = 0; i < 5; i++) {
            const zoneElement = document.querySelector(`[data-zone="${playerType}-s${i + 1}"]`);
            if (field.traps[i]) {
                const cardElement = this.createCardElement(field.traps[i], playerType === 'opponent');
                zoneElement.appendChild(cardElement);
                zoneElement.classList.add('occupied');
            }
        }
    }

    // Cria um elemento de carta
    createCardElement(card, isOpponent) {
        const cardElement = document.createElement('div');
        cardElement.className = `card ${card.type} ${isOpponent ? 'opponent' : ''}`;
        cardElement.dataset.cardId = card.id;
        
        cardElement.innerHTML = `
            <div class="card-name">${card.name}</div>
            ${card.type === 'monster' ? `
                <div class="card-atk">ATK: ${card.atk}</div>
                <div class="card-def">DEF: ${card.def}</div>
            ` : ''}
        `;
        
        return cardElement;
    }

    // Atualiza os controles do jogo
    updateControls() {
        const drawButton = document.getElementById('drawCard');
        const endPhaseButton = document.getElementById('endPhase');
        const endTurnButton = document.getElementById('endTurn');
        
        // Habilita/desabilita botões baseado no estado do jogo
        drawButton.disabled = this.gameOver || !this.isPlayerTurn || this.currentPhase !== 'draw';
        endPhaseButton.disabled = this.gameOver || !this.isPlayerTurn;
        endTurnButton.disabled = this.gameOver || !this.isPlayerTurn;
    }

    // Manipula cliques em cartas
    onCardClick(card, index, isOpponent) {
        if (isOpponent || this.gameOver || !this.isPlayerTurn) {
            return;
        }
        
        // Mostra detalhes da carta
        this.showCardDetails(card);
    }

    // Mostra detalhes de uma carta
    showCardDetails(card) {
        const modal = document.getElementById('cardModal');
        const details = document.getElementById('cardDetails');
        
        details.innerHTML = `
            <h3>${card.name}</h3>
            <p><strong>Tipo:</strong> ${card.type}</p>
            ${card.attribute !== 'spell' && card.attribute !== 'trap' ? `<p><strong>Atributo:</strong> ${card.attribute}</p>` : ''}
            ${card.level > 0 ? `<p><strong>Nível:</strong> ${card.level}</p>` : ''}
            ${card.atk > 0 ? `<p><strong>ATK:</strong> ${card.atk}</p>` : ''}
            ${card.def > 0 ? `<p><strong>DEF:</strong> ${card.def}</p>` : ''}
            <p><strong>Descrição:</strong> ${card.description}</p>
        `;
        
        modal.style.display = 'block';
    }
}

// Inicia o jogo quando a página carrega
document.addEventListener('DOMContentLoaded', () => {
    new YuGiOhGame();
});
