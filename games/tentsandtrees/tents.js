
window.onload = (e) => {
    setup();
};


const width = 10;
const height = 10;
const trees = 15;

let mouseDown = false;
let mouseBtn = 0;
let mouseAction = null;

let pressed = null;


let grid = [];
let topsums = [];
let leftsums = [];


let gameOver = false;


function setup() {

    const board = document.querySelector('#board');
    const boardbox = document.querySelector('#boardbox');
    const boardleft = document.querySelector('#boardleft');
    const boardtop = document.querySelector('#boardtop');
    
    boardbox.style.gridTemplateRows = `1fr ${height}fr`;
    boardleft.style.gridTemplateRows = `repeat(${height}, 1fr)`;
    boardbox.style.gridTemplateColumns = `1fr ${width}fr`;
    boardtop.style.gridTemplateColumns = `repeat(${width}, 1fr)`;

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

        tile.addEventListener('animationend', e=>tile.classList.remove('press'));

        board.appendChild(tile);
    }


    document.addEventListener('pointerdown', (e) => {
        mouseDown = true;
        mouseBtn = e.button;
    });

    document.addEventListener("contextmenu", (event) => {
        event.preventDefault();
    });

    document.querySelectorAll('.tile').forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
            click(btn, e.button);
        });

        btn.addEventListener("contextmenu", (event) => {
            event.preventDefault();
        });

        btn.addEventListener('pointerenter', (e) => {
            if (mouseDown) click(btn, mouseBtn);
        });
    });

    document.addEventListener('pointerup', (e) => {
        mouseDown = false;
        release();
    });


    grid = [];
    topsums = [];
    leftsums = [];

    for (let x=0; x<width; x++) {
        topsums.push(0);
        grid.push([]);
        for (let y=0; y<height; y++) {
            if (x==0) leftsums.push(0);
            grid[x].push(new TreeTile(document.querySelector(`.x${x}y${y}`)));
        }
    }

    for (let i=0; i<trees; i++) {
        placeTree();
    }

    boardtop.innerHTML = topsums.map(v=>`<p>${v}</p>`).join('');
    boardleft.innerHTML = leftsums.map(v=>`<p>${v}</p>`).join('');
    display();
}


const DIRS = [
    {x:0,y:-1},
    {x:0,y:1},
    {x:-1,y:0},
    {x:1,y:0},
]

function placeTree() {
    let good = false;
    while (!good) {
        good = true;
        let x = Math.floor(Math.random() * width);
        let y = Math.floor(Math.random() * height);

        if (grid[x][y].tree || grid[x][y].shouldTent) {
            good = false;
        }
        else {
            let dir = DIRS[Math.floor(Math.random() * 4)];
            if (x+dir.x<0 || x+dir.x>=width || y+dir.y<0 || y+dir.y>=height || grid[x+dir.x][y+dir.y].tree || grid[x+dir.x][y+dir.y].shouldTent) {
                good = false;
            }
            else {
                for (let x2=x+dir.x-1; x2<=x+dir.x+1; x2++) {
                    for (let y2=y+dir.y-1; y2<=y+dir.y+1; y2++) {
                        if (x2<0 || x2>=width || y2<0 || y2>=height) continue;
                        if (grid[x2][y2].shouldTent) good = false;
                    }
                }

                if (good) {
                    grid[x][y].tree = true;
                    grid[x+dir.x][y+dir.y].shouldTent = true;
                    topsums[x+dir.x] += 1;
                    leftsums[y+dir.y] += 1;
                }
            }
        }
    }
}



function click(btn, mouseIdx) {
    if (gameOver) return;
    btn.classList.add('press');

    const tile = grid[btn.dataset.x][btn.dataset.y];
    if (tile.tree) return;

    if (mouseIdx === 0 && !tile.grass) {
        //left button
        if (!mouseAction) {
            tile.tent = !tile.tent;
            if (tile.tent) mouseAction = 'set';
            else mouseAction = 'unset';
        }
        else {
            tile.tent = mouseAction==='set';
        }
    }
    else if (mouseIdx === 2 && !tile.tent) {
        //right button
        if (!mouseAction) {
            tile.grass = !tile.grass;
            if (tile.grass) mouseAction = 'set';
            else mouseAction = 'unset';
        }
        else {
            tile.grass = mouseAction==='set';
        }
    }

    display();
}

function release() {
    pressed = null;
    mouseAction = null;
}



function lose() {
    gameOver = true;
    document.getElementById('info').innerHTML = 'You lose :(';
}

function win() {
    gameOver = true;
    document.getElementById('info').innerHTML = 'You win :D';
}


function display() {
    for (let x=0; x<width; x++) {
        for (let y=0; y<height; y++) {
            grid[x][y].display();
        }
    }
}


function haswon() {
    
}



class TreeTile {
    constructor(elem) {
        this.tree = false;
        this.shouldTent = false;
        this.tent = false;
        this.grass = false;
        this.elem = elem;
    }

    display() {
        this.elem.style.backgroundColor = 'gray';
        this.elem.innerHTML = '<p></p>';

        // if (this.shouldTent) {
        //     this.elem.innerHTML = '<p>Te</p>';
        // }
        
        if (this.tree) {
            this.elem.style.backgroundColor = 'darkgreen';
            this.elem.innerHTML = '<p>Tr</p>';
        }
        else if (this.grass) {
            this.elem.style.backgroundColor = 'green';
            this.elem.innerHTML = '<p></p>';
        }
        else if (this.tent) {
            this.elem.style.backgroundColor = 'brown';
            this.elem.innerHTML = '<p>Te</p>';
        }

    }
}