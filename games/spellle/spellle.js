
window.onload = async (e) => {
    const params = new URLSearchParams(window.location.search);

    if (params.get('l')) width = params.get('l');
    if (params.get('g')) height = params.get('g');

    await getWords();
    setup();
    newgame();
};

let width = 5;
let height = 6;

let mouseDown = false;
let pressedHint = null;

let playingWord = '';
let playedWords = [];
let target = '';
let gameOver = false;

let words;

async function getWords() {
    let response = await fetch('../../dictionary.txt');
    let text = await response.text();

    words = text.split('\n');
}

function setup() {
    buildHintboard();

    document.addEventListener('keydown', keydownEvent);

    document.addEventListener('pointerdown', (e) => {
        mouseDown = true;
    });

    document.querySelectorAll('.hint').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
            hintpress(btn);
        });
    });

    document.addEventListener('pointerup', (e) => {
        mouseDown = false;
        hintrelease();
    });


    document.querySelector('#newgame').addEventListener('click', (e) => {
        e.currentTarget.blur();
        newgame();
    });
}

function hintpress(btn) {
    pressedHint = btn;
    pressedHint.classList.add('press');

    if (gameOver) return;
    if (playingWord.length < width && btn.dataset.letter !== ' ') {
        playingWord += btn.dataset.letter;
        board.querySelector(`.x${playingWord.length-1}y${playedWords.length}`).classList.add('press');
    }
    display();
}

function hintrelease() {
    if (pressedHint) {
        pressedHint.classList.remove('press');
        pressedHint = null;
    }
}



function newgame() {
    playingWord = '';
    playedWords = [];
    target = '';
    gameOver = false;
    mouseDown = false;
    document.getElementById('info').innerHTML = '';

    const board = document.querySelector('#board');
    
    
    board.style.gridTemplateRows = `repeat(${height}, 1fr)`;
    board.style.gridTemplateColumns = `repeat(${width}, 1fr)`;
    board.style.aspectRatio = `${width} / ${height}`;

    board.replaceChildren();

    for (let i = 0; i < width*height; i++) {
        let tile = document.createElement('div');
        tile.innerHTML = `<p> </p>`;
        tile.className = 'tile';
        tile.style.fontWeight = 600;
        tile.style.backgroundColor = 'lightgray';
        

        let x = i % width;
        let y = (i-x) / width;
        tile.id = `x${x}y${y}`;

        tile.classList.add(`x${x}y${y}`);


        tile.addEventListener('animationend', e=>tile.classList.remove('press')); 

        board.appendChild(tile);
    }

    let usedWords = words.filter(w => w.length == width);
    target = usedWords[Math.floor(Math.random() * usedWords.length)];
}

const HINTLETTERS = "QWERTYUIOPASDFGHJKL  ZXCVBNM  ";
function buildHintboard() {
    const hintboard = document.querySelector('#hintboard');
    hintboard.style.gridTemplateRows = `repeat(3, 1fr)`;
    hintboard.style.gridTemplateColumns = `repeat(${HINTLETTERS.length / 3}, 1fr)`;
    hintboard.style.aspectRatio = `${HINTLETTERS.length / 3} / 3`;

    for (let i = 0; i < HINTLETTERS.length; i++) {
        let tile = document.createElement('div');
        tile.innerHTML = `<p>${HINTLETTERS[i]}</p>`;
        tile.className = 'tile';
        tile.classList.add('hint');
        tile.style.fontWeight = 600;
        tile.style.backgroundColor = 'lightgray';

        tile.dataset.letter = HINTLETTERS[i];
        
        if (HINTLETTERS[i] !== ' ') {
            tile.id = `hint_${HINTLETTERS[i].toLowerCase()}`;
        }

        tile.addEventListener('animationend', e=>tile.classList.remove('press')); 

        hintboard.appendChild(tile);
    }
}

function updateHintboard() {
    let fullplayed = playedWords.join('');
    for (let letter of 'QWERTYUIOPASDFGHJKLZXCVBNM') {
        if (fullplayed.includes(letter) && !(target.includes(letter))) {
            document.querySelector(`#hint_${letter.toLowerCase()}`).style.backgroundColor = 'gray';
        }
        else {
            document.querySelector(`#hint_${letter.toLowerCase()}`).style.backgroundColor = 'lightgray';
        }
    }
}


function keydownEvent(e) {
    if (e.code.startsWith('Key')) {
        //console.log(e.code[3]);
        document.querySelector(`#hint_${e.code[3].toLowerCase()}`).classList.add('press');

        if (gameOver) return;
        if (playingWord.length < width) {
            playingWord += e.code[3];
            document.querySelector(`#board .x${playingWord.length-1}y${playedWords.length}`).classList.add('press');
        }
        
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
        if (gameOver) return;
        document.querySelector(`#board .x${playingWord.length-1}y${playedWords.length}`).classList.add('press');
        playingWord = playingWord.slice(0, -1);
    }
    if (e.key === 'Enter' && playingWord.length == width && words.includes(playingWord)) {
        if (gameOver) return;
        playWord();
    }
    display();
}



function playWord() {
    if (gameOver || !(playingWord.length == width && words.includes(playingWord))) return;

    playedWords.push(playingWord);

    for (let i = 0; i < playingWord.length; i++) {
        document.querySelector(`#board .x${i}y${playedWords.length-1}`).classList.add('press');
    }

    if (playingWord === target) win();
    else if (playedWords.length == height) lose();

    playingWord = '';
    display();
}

function win() {
    gameOver = true;
    document.getElementById('info').innerHTML = '<h2>You win!</h2>';
}

function lose() {
    gameOver = true;
    document.getElementById('info').innerHTML = `<h2>You lose - the word was ${target}</h2>`;
}


function display() {
    for (let w=0; w<playedWords.length; w++) {
        let cols = getColors(target, playedWords[w]);
        for (let i=0; i<width; i++) {
            let tile = document.querySelector(`#board .x${i}y${w}`);
            tile.innerHTML = `<p>${playedWords[w][i]}</p>`;
            tile.style.backgroundColor = cols[i];
        }
    }

    if (playedWords.length >= height) return;

    for (let i=0; i<width; i++) {
        if (playingWord.length <= i) {
            document.querySelector(`#board .x${i}y${playedWords.length}`).innerHTML = `<p></p>`;
        }
        else {
            document.querySelector(`#board .x${i}y${playedWords.length}`).innerHTML = `<p>${playingWord[i]}</p>`;
        }
    }

    updateHintboard();
}

function getColors(targetWord, testWord) {
    let colors = [];

    let counts = {};
    for (let l = 0; l < targetWord.length; l++) {
        if (!counts[targetWord[l]]) counts[targetWord[l]] = 0;
        counts[targetWord[l]] += 1;

        colors.push('gray');
    }

    for (let l = 0; l < testWord.length; l++) {
        if (l >= targetWord.length) continue;

        if (testWord[l] === targetWord[l]) {
            colors[l] = 'green';
            counts[testWord[l]] -= 1;
        }
    }

    for (let l = 0; l < testWord.length; l++) {
        if (l >= targetWord.length) continue;

        //if not green
        if (testWord[l] !== targetWord[l]) {
            //if in word and still allowed to be yellow
            if (targetWord.includes(testWord[l]) && counts[testWord[l]] > 0) {
                colors[l] = 'yellow';
                counts[testWord[l]] -= 1;
            }
        }
    }

    return colors;
}