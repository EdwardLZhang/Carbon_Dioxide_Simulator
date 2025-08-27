let width = 10;
let height = 10;
let boxSize = 600;
let environment = [];
let fires = []; //Given in the form [x, y, time]
let trees = []; //Given in the form [x, y, time, size] Trees have size from 0-4
let wheat = []; //Given in the form [x, y, time, size] Wheat has size from 0-2
for (let i = 0; i < height; i++) {
  let r = [];
  for (let j = 0; j < width; j++) {
    r.push(0);
  }
  environment.push(r);
}

//Messages
let deathMessages = ["burned to death", "froze to death", "died of starvation", "asphyxiated"];
let simTitleMessage = "Goal: lower carbon dioxide concentration to 280 ppm";

//Atmosphere
let co2Init = 420;
let carbonDioxide = co2Init;
let oxygen = 200000;
let otherGases = 799580;
let exhaleCO2 = 1;
let inhaleO2 = 1;
let burnCO2 = 10;
let burnO2 = 10;
let treeCO2 = 2;
let treeO2 = 2;
let wheatCO2 = 1;
let wheatO2 = 1;

//Human
let hunger = 100;
let eat = 10;
let hungerLoss = 2;
let isAlive = true;
let nearFire = 0;
let x = 0;
let y = 0;
let dir = 2; //0,1,2,3 corresponds to up, right, down, left

//Inventory
let invOpen = false;
let wood = 10;
let food = 10;
let treeSeeds = 10;
let wheatSeeds = 10;

//Temperature
let tInit = 13.9;
let globalTemp = tInit;
let bodyTemp = globalTemp;
let yearAmplitude = 10;
let dayAmplitude = 5;
let minTemp = 4;
let maxTemp = 35;
let fireTemp = 25;
let tempMult = 30;

//Time
let dt = 1; //hours
let time = 0;
let unsafeTime = -1;
let tempTime = 4;
let changeTime = false;
let treeGrowTime = 12;
let wheatGrowTime = 8;
let annum = 365;

//Assets
let playerSprites = ["Player_Up", "Player_Right", "Player_Down", "Player_Left"];
let fireSprite = "Campfire.png";
let treeSprite = "Tree";
let wheatSprite = "Wheat";

window.addEventListener("load", main);
document.onkeydown = checkKeycode;

function checkKeycode(e) {
  var keycode;
  if (window.event)
  	{keycode = window.event.keyCode;}
  else if (e)
  	{keycode = e.which;}
  if (isAlive) {
    if (keycode == 87) {
      moveUp();
    } else if (keycode == 65) {
      moveLeft();
    } else if (keycode == 83) {
      moveDown();
    } else if (keycode == 68) {
      moveRight();
    } else if (keycode == 73) {
      inventory();
    } else if (keycode == 69) {
      eatFood();
    } else if (keycode == 70) {
      placeFire();
    } else if (keycode == 79) {
      plantTree();
    } else if (keycode == 80) {
      plantWheat();
    } else if (keycode == 32) {
      harvest();
    } else if (keycode == 37) {
      turnLeft();
    } else if (keycode == 38) {
      turnUp();
    } else if (keycode == 39) {
      turnRight();
    } else if (keycode == 40) {
      turnDown();
    }
  }
}

function main() {
  let box = document.getElementById("box");
  let inventory = document.getElementById("inventory");

  for (let row = 0; row < height; row++) {
    box.innerHTML += "<div class='row'>";
    for (let col = 0; col < width; col++) {
      box.innerHTML += `<div class='gridBox' id='${row},${col}'></div>`;
    }
    box.innerHTML += "</div>";
    let gridBoxes = document.getElementsByClassName("gridBox");
    for (let gridBox of gridBoxes) {
      gridBox.style.width = (boxSize / width) + "px";
      gridBox.style.height = (boxSize / height) + "px";
    }
  }
  inventory.style.height = boxSize;
  inventory.style.width = boxSize;
  inventory.style.display = "none";
  document.getElementsByTagName("h1")[0].innerText = simTitleMessage;
  update();
  window.addEventListener("keydown", function() {
    if (isAlive) {
      update();
    }
  });
}
function moveUp() {
  if (y != 0) {
    if (environment[x][y - 1] == 0) {
      y--;
      breathe();
      useEnergy();
      time += dt;
      changeTime = true;
    }
  }
  dir = 0;
}
function moveLeft() {
  if (x != 0) {
    if (environment[x - 1][y] == 0) {
      x--;
      breathe();
      useEnergy();
      time += dt;
      changeTime = true;
    }
  }
  dir = 3;
}
function moveDown() {
  if (y != height - 1) {
    if (environment[x][y + 1] == 0) {
      y++;
      breathe();
      useEnergy();
      time += dt;
      changeTime = true;
    }
  }
  dir = 2;
}
function moveRight() {
  if (x != width - 1) {
    if (environment[x + 1][y] == 0) {
      x++;
      breathe();
      useEnergy();
      time += dt;
      changeTime = true;
    }
  }
  dir = 1;
}
function update() {
  //Clear board
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col ++) {
      document.getElementById(`${row},${col}`).innerHTML = "";
    }
  }
  let warnMessage = document.getElementsByTagName("h1")[0];

  for (let fire of fires) {
    if (Math.abs(x - fire[0]) <= 1 && Math.abs(y - fire[1]) <= 1) {
      nearFire = 1;
      break;
    } else {
      nearFire = 0;
    }
  }
  if (fires.length == 0) {
    nearFire = 0;
  }
  globalTemp = tInit + tempMult * Math.log(carbonDioxide/co2Init);
  bodyTemp = globalTemp - yearAmplitude * Math.cos(2 * Math.PI * time / (annum * 24)) - dayAmplitude * Math.cos(2 * Math.PI * time / 24) + nearFire * fireTemp;
  if (changeTime) {
    if (bodyTemp > maxTemp) {
      unsafeTime += dt;
      document.getElementsByTagName("body")[0].style.backgroundColor = "orange";
      warnMessage.innerText = "You are too hot!";
      warnMessage.backgroundColor = "orange";
    } else if (bodyTemp < minTemp) {
      unsafeTime += dt;
      document.getElementsByTagName("body")[0].style.backgroundColor = "lightblue";
      warnMessage.innerText = "You are too cold!";
      warnMessage.backgroundColor = "lightblue";
    } else {
      unsafeTime = 0;
      document.getElementsByTagName("body")[0].style.backgroundColor = "white";
      warnMessage.innerText = simTitleMessage;
      warnMessage.style.backgroundColor = "white";
    }
    for (let f = 0; f < fires.length; f++) {
      fires[f][2] += dt;
      carbonDioxide += burnCO2;
      oxygen -= burnO2;
      if (fires[f][2] > 12) {
        environment[fires[f][0]][fires[f][1]] = 0;
        fires.splice(f, 1);
        f--;
      }
    }
    for (let t = 0; t < trees.length; t++) {
      trees[t][2] += dt;
      carbonDioxide -= treeCO2;
      oxygen += treeO2;
      trees[t][3] = Math.floor(trees[t][2] / treeGrowTime);
      if (trees[t][3] > 4) {
        trees[t][3] = 4;
      }
    }
    for (let w = 0; w < wheat.length; w++) {
      wheat[w][2] += dt;
      carbonDioxide -= wheatCO2;
      oxygen += wheatO2;
      wheat[w][3] = Math.floor(wheat[w][2] / wheatGrowTime);
      if (wheat[w][3] > 2) {
        wheat[w][3] = 2;
      }
    }
  }
  //Display
  for (fire of fires) {
    document.getElementById(`${fire[1]},${fire[0]}`).innerHTML = "<img src='Assets/" + fireSprite + "'>";
  }
  for (tree of trees) {
    let b = document.getElementById(`${tree[1]},${tree[0]}`);
    b.innerHTML = "<img src='Assets/" + treeSprite + tree[3] + ".png'>"
  }
  for (plant of wheat) {
    let b = document.getElementById(`${plant[1]},${plant[0]}`);
    b.innerHTML = "<img src='Assets/" + wheatSprite + plant[3] + ".png'>";
  }
  document.getElementById(`${y},${x}`).innerHTML = "<img src='Assets/" + playerSprites[dir] + ".png'>";
  document.getElementById("co2ppm").innerText = (1000000 * carbonDioxide / (carbonDioxide + oxygen + otherGases)).toFixed(3);
  document.getElementById("globalTemp").innerText = globalTemp.toFixed(2);
  document.getElementById("bodyTemp").innerText = bodyTemp.toFixed(2);
  document.getElementById("hungerBar").innerText = hunger.toFixed(2);
  document.getElementById("invWood").innerText = wood;
  document.getElementById("invFood").innerText = food;
  document.getElementById("invTreeSeeds").innerText = treeSeeds;
  document.getElementById("invWheatSeeds").innerText = wheatSeeds;
  document.getElementById("time").innerText = time % 24;
  document.getElementById("day").innerText = Math.floor(time / 24) % annum + 1;
  if (hunger <= 20) {
    document.getElementById("hungerBar").style.backgroundColor = "red";
    warnMessage.innerText = "You are starving!";
    warnMessage.style.backgroundColor = "red";
  } else {
    document.getElementById("hungerBar").style.backgroundColor = "lightgreen";
  }
  //Life check
  if (unsafeTime >= tempTime) {
    if (bodyTemp >= maxTemp) {
      die(0);
    } else if (bodyTemp <= minTemp) {
      die(1);
    }
  } else if (hunger <= 0) {
    die(2);
  } else if (oxygen <= 0) {
    die(3);
  }
  if (carbonDioxide <= 280) {
    win();
  }
  changeTime = false;
}
function breathe() {
  oxygen -= inhaleO2;
  carbonDioxide += exhaleCO2;
}
function eatFood() {
  if (food > 0) {
    hunger += eat;
    if (hunger > 100) {
      hunger = 100;
    }
    food--;
    time++;
    changeTime = true;
  }
}
function useEnergy() {
  hunger -= hungerLoss;
}
function inventory() {
  let box = document.getElementById("box");
  let inv = document.getElementById("inventory");
  if (invOpen) {
    box.style.display = "block";
    box.style.border = 0;
    inv.style.display = "none";
    invOpen = false;
  } else {
    box.style.display = "none";
    inv.style.display = "block";
    invOpen = true;
  }
}
function die(c) {
  isAlive = false;
  let body = document.getElementsByTagName("body")[0];
  body.innerHTML = "<h1>You " + deathMessages[c] + "!</h1><h2>Reload the page to play again.</h2><p><a href='index.html'>Index</a>";
}
function placeFire() {
  if (wood > 0) {
    if (dir == 0) {
      if (y != 0 && environment[x][y - 1] == 0) {
        environment[x][y - 1] = 1;
        fires.push([x, y - 1, 0]);
        wood--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 1 &&x != width - 1) {
      if (environment[x + 1][y] ==0) {
        environment[x + 1][y] = 1;
        fires.push([x + 1, y, 0]);
        wood--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 2 && y != height - 1) {
      if (environment[x][y + 1] == 0) {
        environment[x][y + 1] = 1;
        fires.push([x, y + 1, 0]);
        wood--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 3 && x != 0) {
      if (environment[x - 1][y] == 0) {
        environment[x - 1][y] = 1;
        fires.push([x - 1, y, 0]);
        wood--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    }
  }
}
function plantTree() {
  if (treeSeeds > 0) {
    if (dir == 0) {
      if (y != 0 && environment[x][y - 1] == 0) {
        environment[x][y - 1] = 2;
        trees.push([x, y - 1, 0, 0]);
        treeSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 1) {
      if (x != width - 1 && environment[x + 1][y] ==0) {
        environment[x + 1][y] = 2;
        trees.push([x + 1, y, 0, 0]);
        treeSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 2 ) {
      if (y != height - 1&& environment[x][y + 1] == 0) {
        environment[x][y + 1] = 2;
        trees.push([x, y + 1, 0, 0]);
        treeSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 3 ) {
      if (x != 0&& environment[x - 1][y] == 0) {
        environment[x - 1][y] = 2;
        trees.push([x - 1, y, 0, 0]);
        treeSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    }
  }
}
function plantWheat() {
  if (wheatSeeds > 0) {
    if (dir == 0) {
      if (y != 0 && environment[x][y - 1] == 0) {
        environment[x][y - 1] = 3;
        wheat.push([x, y - 1, 0, 0]);
        wheatSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 1) {
      if (x != width - 1 && environment[x + 1][y] ==0) {
        environment[x + 1][y] = 3;
        wheat.push([x + 1, y, 0, 0]);
        wheatSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 2 ) {
      if (y != height - 1 && environment[x][y + 1] == 0) {
        environment[x][y + 1] = 3;
        wheat.push([x, y + 1, 0, 0]);
        wheatSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    } else if (dir == 3) {
      if (x != 0 && environment[x - 1][y] == 0) {
        environment[x - 1][y] = 3;
        wheat.push([x - 1, y, 0, 0]);
        wheatSeeds--;
        time += dt;
        changeTime = true;
        useEnergy();
        breathe();
      }
    }
  }
}
function harvest() {
  if (dir == 0 && y != 0) {
    let code = environment[x][y - 1];
    if (code == 1) {
      putOutFire(x, y - 1);
    } else if (code == 2) {
      harvestTree(x, y - 1);
    } else if (code == 3) {
      harvestWheat(x, y - 1);
    }
  } else if (dir == 1 && x != width - 1) {
    let code = environment[x + 1][y];
    if (code == 1) {
      putOutFire(x + 1, y);
    } else if (code == 2) {
      harvestTree(x + 1, y);
    } else if (code == 3) {
      harvestWheat(x + 1, y);
    }
  } else if (dir == 2 && y != height - 1) {
    let code = environment[x][y + 1];
    if (code == 1) {
      putOutFire(x, y + 1);
    } else if (code == 2) {
      harvestTree(x, y + 1);
    } else if (code == 3) {
      harvestWheat(x, y + 1);
    }
  } else if (dir == 3 && x != 0) {
    let code = environment[x - 1][y];
    if (code == 1) {
      putOutFire(x - 1, y);
    } else if (code == 2) {
      harvestTree(x - 1, y);
    } else if (code == 3) {
      harvestWheat(x - 1, y);
    }
  }
}
function putOutFire(xPos, yPos) {
  time += dt;
  changeTime = true;
  useEnergy();
  breathe();
  environment[xPos][yPos] = 0;
  let index = 0;
  for (let f = 0; f < fires.length; f++) {
    if (fires[f][0] == xPos && fires[f][1] == yPos) {
      index = f;
      break;
    }
  }
  fires.splice(index, 1);
}
function harvestTree(xPos, yPos) {
  useEnergy();
  breathe();
  time += dt;
  changeTime = true;
  environment[xPos][yPos] = 0;
  let index = 0;
  for (let t = 0; t < trees.length; t++) {
    if (trees[t][0] == xPos && trees[t][1] == yPos) {
      index = t;
      break;
    }
  }
  treeSeeds += trees[index][3];
  wood += trees[index][3];
  trees.splice(index, 1);
}
function harvestWheat(xPos, yPos) {
  useEnergy();
  breathe();
  time += dt;
  changeTime = true;
  environment[xPos][yPos] = 0;
  let index = 0;
  for (let w = 0; w < wheat.length; w++) {
    if (wheat[w][0] == xPos && wheat[w][1] == yPos) {
      index = w;
      break;
    }
  }
  wheatSeeds += wheat[index][3];
  food += wheat[index][3];
  wheat.splice(index, 1);
}
function turnUp() {
  dir = 0;
}
function turnRight() {
  dir = 1;
}
function turnDown() {
  dir = 2;
}
function turnLeft() {
  dir = 3;
}
function win() {
  isAlive = false;
  let body = document.getElementsByTagName("body")[0];
  body.innerHTML = "<h1>You win!</h1><h2>Reload the page to play again.</h2><p><a href='index.html'>Index</a>";
}
