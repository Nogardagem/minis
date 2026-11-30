


window.onload = async (e) => {
    await getWords();
    setup();
};

const width = 5;
const height = 6;

let mousedown = false;



let playingWord = '';
let playedWords = [];
let target = '';

let words;

async function getWords() {
    let response = await fetch('../../dictionary.txt');
    let text = await response.text();

    
    words = text.split('\n');
    words = words.filter(w => w.length == width);
}

function setup() {
    const board = document.querySelector('#board');
    
    board.style.gridTemplateRows = `repeat(${height}, 1fr)`;
    board.style.gridTemplateColumns = `repeat(${width}, 1fr)`;
    board.style.aspectRatio = `${width} / ${height}`;

    for (let i = 0; i < width*height; i++) {
        let tile = document.createElement('div');
        tile.innerHTML = `<p> </p>`;
        tile.className = 'tile';
        

        let x = i % width;
        let y = (i-x) / width;
        tile.id = `x${x}y${y}`;

        tile.classList.add(`x${x}y${y}`);

        board.appendChild(tile);
    }



    document.addEventListener('keydown', (e) => {
        if (e.code.startsWith('Key')) {
            //console.log(e.code[3]);
            if (playingWord.length < width) {
                playingWord += e.code[3];
            }
            
        }
        if (e.key === 'Backspace' || e.key === 'Delete') {
            playingWord = playingWord.slice(0, -1);
        }
        if (e.key === 'Enter' && playingWord.length == width && words.includes(playingWord)) {
            playedWords.push(playingWord);
            playingWord = '';
        }
        display();
    });


    document.addEventListener('pointerdown', (e) => {
        mouseDown = true;
    });

    document.querySelectorAll('.tile').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
            
        });

        btn.addEventListener('pointerenter', (e) => {
            
        });
    });

    document.addEventListener('pointerup', (e) => {
        mouseDown = false;
        
    });


    target = words[Math.floor(Math.random() * words.length)];
}

function display() {
    for (let w=0; w<playedWords.length; w++) {
        let cols = getColors(target, playedWords[w]);
        for (let i=0; i<width; i++) {
            let tile = board.querySelector(`.x${i}y${w}`);
            tile.innerHTML = `<p>${playedWords[w][i]}</p>`;
            tile.style.backgroundColor = cols[i];
        }
    }

    for (let i=0; i<width; i++) {
        if (playingWord.length <= i) {
            board.querySelector(`.x${i}y${playedWords.length}`).innerHTML = `<p></p>`;
        }
        else {
            board.querySelector(`.x${i}y${playedWords.length}`).innerHTML = `<p>${playingWord[i]}</p>`;
        }
    }
}

function getColors(targetWord, testWord) {
    let colors = [];

    let counts = {};
    for (let l = 0; l < targetWord.length; l++) {
        if (!counts[targetWord[l]]) counts[targetWord[l]] = 0;
        counts[targetWord[l]] += 1;

        colors.push('lightgray');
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