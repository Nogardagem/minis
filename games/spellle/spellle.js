


window.onload = (e) => {
    setup();
};

const width = 5;
const height = 6;

let mousedown = false;



let playingWord = '';
let playedWords = 0;


function setup() {
    const words = document.querySelector('#words');
    
    words.style.gridTemplateRows = `repeat(${height}, 1fr)`;
    words.style.gridTemplateColumns = `repeat(${width}, 1fr)`;
    words.style.aspectRatio = `${width} / ${height}`;

    for (let i = 0; i < width*height; i++) {
        let tile = document.createElement('div');
        tile.innerHTML = `<p> </p>`;
        tile.className = 'tile';
        

        let x = i % width;
        let y = (i-x) / width;
        tile.id = `x${x}y${y}`;

        tile.classList.add(`x${x}y${y}`);

        words.appendChild(tile);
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
}

function display() {
    for (let i=0; i<width; i++) {
        if (playingWord.length <= i) {
            words.querySelector(`.x${i}y0`).innerHTML = `<p></p>`;
        }
        else {
            words.querySelector(`.x${i}y0`).innerHTML = `<p>${playingWord[i]}</p>`;
        }
    }
}