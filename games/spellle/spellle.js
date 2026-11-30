


window.onload = (e) => {
    setup();
};

const width = 10;
const height = 10;

let mousedown = false;

function setup() {
    const board = document.querySelector('#board');
    
    board.style.gridTemplateRows = `repeat(${width}, 1fr)`;
    board.style.gridTemplateColumns = `repeat(${height}, 1fr)`;

    for (let i = 0; i < width*height; i++) {
        let tile = document.createElement('div');
        tile.innerHTML = `<p> a </p>`;
        tile.className = 'tile';
        

        let x = i % width;
        let y = (i-x) / width;
        tile.id = `x${x}y${y}`;

        tile.classList.add(`x${x}y${y}`);

        board.appendChild(tile);
    }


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
