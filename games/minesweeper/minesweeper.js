


window.onload = (e) => {
    setup();
};


const width = 15;
const height = 15;

let mouseDown = false;

let pressed = null;


let grid = [];
let mines = 35;


let gameOver = false;
let firstClear = true;


function setup() {

    const board = document.querySelector('#board');
    
    board.style.gridTemplateRows = `repeat(${height}, 1fr)`;
    board.style.gridTemplateColumns = `repeat(${width}, 1fr)`;

    for (let i = 0; i < width*height; i++) {
        let tile = document.createElement('div');
        tile.innerHTML = '<p>M</p>';
        tile.className = 'tile';
        tile.style.fontWeight = 600;
        

        let x = i % width;
        let y = (i-x) / width;
        tile.id = `x${x}y${y}`;

        tile.dataset.x = x;
        tile.dataset.y = y;

        tile.classList.add(`x${x}y${y}`);

        board.appendChild(tile);
    }


    document.addEventListener('pointerdown', (e) => {
        mouseDown = true;
    });

    document.querySelectorAll('.tile').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
            if (e.button === 0) {
                press(btn);
            }
            if (e.button === 2) {
                flag(btn);
            }
        });

        btn.addEventListener("contextmenu", (event) => {
            event.preventDefault();
        });

        // btn.addEventListener('pointerenter', (e) => {
        //     if (mouseDown) press(btn);
        // });
    });

    document.addEventListener('pointerup', (e) => {
        mouseDown = false;
        release();
    });


    generate();

    display();

}


function generate() {
    grid = [];
    for (let x=0; x<width; x++) {
        grid.push([]);
        for (let y=0; y<height; y++) {
            grid[x].push(new MineTile(document.querySelector(`.x${x}y${y}`)));
        }
    }
}

function newGame() {
    gameOver = false;
    firstClear = true;
    document.querySelector('#info').innerText = '';
    generate();
    display();
}


function press(btn) {
    if (gameOver) return;

    pressed = btn;
    btn.classList.add('active');


    if (firstClear) {
        firstClear = false;
        placeMines(Number(btn.dataset.x), Number(btn.dataset.y));
    }


    if (grid[btn.dataset.x][btn.dataset.y].mine) lose();


    clear(Number(btn.dataset.x), Number(btn.dataset.y));
    display();
}

function placeMines(zeroX, zeroY) {
    let mineTries = mines;
    while (mineTries > 0) {
        let x = Math.floor(Math.random() * width);
        let y = Math.floor(Math.random() * height);

        //if near start, skip going here
        if (Math.abs(x-zeroX)<=1 && Math.abs(y-zeroY)<=1) continue;

        if (!grid[x][y].mine) {
            grid[x][y].mine = true;
            mineTries -= 1;
        }
    }
}

function flag(btn) {
    if (gameOver) return;
    pressed = btn;
    btn.classList.add('active');

    grid[btn.dataset.x][btn.dataset.y].toggleFlag();
    display();
}

function release() {
    if (pressed) pressed.classList.remove('active');
    pressed = null;
}



function lose() {
    gameOver = true;
    document.getElementById('info').innerText = 'You lose :(';
}

function win() {
    gameOver = true;
    document.getElementById('info').innerText = 'You win :D';
}


function display() {
    for (let x=0; x<width; x++) {
        for (let y=0; y<height; y++) {
            grid[x][y].display();
        }
    }
}


function clear(x, y, r=false) {
    if (grid[x][y].clear || grid[x][y].flag) return;
    grid[x][y].clear = true;

    if (grid[x][y].num == 0) {
        for (let x2 = x-1; x2 <= x+1; x2++) {
            if (x2 < 0 || x2 >= width) continue;
            for (let y2 = y-1; y2 <= y+1; y2++) {
                if (y2 < 0 || y2 >= height) continue;
                clear(x2, y2, true);
            }
        }
    }

    if (!r) {
        if (haswon()) win();
    }

    if (grid[x][y].mine) lose();
}


function haswon() {
    for (let x=0; x<width; x++) {
        for (let y=0; y<height; y++) {
            if (!grid[x][y].clear && !grid[x][y].mine) {
                return false;
            }
        }
    }
    return true;
}



class MineTile {
    constructor(elem) {
        this.mine = false;
        this.clear = false;
        this.flag = false;
        this.elem = elem;
    }

    display() {

        if (this.clear) {
            this.elem.style.backgroundColor = 'lightgray';
        }
        else {
            this.elem.style.backgroundColor = 'gray';
        }

        if (this.flag) {
            this.elem.style.backgroundColor = 'blue';
            this.elem.innerHTML = `<p>F</p>`;
        }
        else if (this.mine && this.clear) {
            this.elem.style.backgroundColor = 'red';
            this.elem.innerHTML = `<p>M</p>`;
        }
        else {
            if (this.num > 0 && this.clear) {
                this.elem.innerHTML = `<p>${this.num}</p>`;
            }
            else {
                this.elem.innerHTML = `<p></p>`;
            }
        }
    }


    toggleFlag() {
        if (this.clear) return;
        this.flag = !this.flag;
    }


    get num() {
        let sum = 0;

        let x1 = Number(this.elem.dataset.x);
        let y1 = Number(this.elem.dataset.y);

        for (let x2 = x1-1; x2 <= x1+1; x2++) {
            if (x2 < 0 || x2 >= width) continue;
            for (let y2 = y1-1; y2 <= y1+1; y2++) {
                if (y2 < 0 || y2 >= height) continue;
                if (x2===x1 && y2===y1) continue;

                if (grid[x2][y2].mine) sum += 1;
            }
        }

        return sum;
    }
}