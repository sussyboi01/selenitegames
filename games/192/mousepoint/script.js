/* globals nwc, rand, getDistance, formatTimeNumber */
/* eslint-disable no-eval */

var canvas = document.getElementById("canvas");
var context = canvas.getContext("2d");
window.requestAnimationFrame(function(){
	context.textBaseline = "middle";
	context.font = "bold 16px 'Times New Roman'";
	context.textAlign = "center";
});

var points = 0;
var totalPoints = 0;
var pointsPerSecond = 0;
var pointsPerSecondResetTime = 0;
var startTime = Date.now();
var lastMouse = {
	x: -1,
	y: -1
};
var newItemDelay = Date.now();
var shopExpandedTimeout = null;
var currentMilestone = -1;
var milestoneConfetti = [];
var gameRunning = true;
var milestones = [250000, 500000, 1000000, 2500000, 7500000, 15000000, 25000000, 40000000, 60000000, 80000000, 100000000, 125000000, 150000000, 200000000, 250000000, 300000000, 400000000, 500000000, 650000000, 750000000, 900000000, 1000000000];
var shop = [
	{
		item: "Multiplier",
		cost: 20000,
		unlock: 1000,
		totalPointsUnlock: false,
		effect: "upgrades.multiplier += .5; document.getElementById('stats').style.display = '';",
		priceMultiplier: 1.3
	},
	{
		item: "Auto Cursor",
		cost: 75000,
		unlock: 50000,
		totalPointsUnlock: false,
		effect: "upgrades.cursors += 1; document.getElementById('stats').style.display = '';",
		priceMultiplier: 1.1
	},
	{
		item: "Auto Cursor Speed+",
		cost: 300000,
		unlock: 500000,
		totalPointsUnlock: false,
		effect: "upgrades.cursorSpeed += 1; document.getElementById('stats').style.display = '';",
		priceMultiplier: 1.4
	},
	{
		item: "Mouse Echo",
		cost: 400000,
		unlock: 300000,
		totalPointsUnlock: false,
		effect: "upgrades.echo += 1; document.getElementById('stats').style.display = '';",
		priceMultiplier: 1.4
	},
	{
		item: "Background Color",
		cost: 10000,
		unlock: 200000,
		totalPointsUnlock: false,
		effect: "changeBackground('rgb('+rand(50, 255)+', '+rand(50, 255)+', '+rand(50, 255)+')');",
		priceMultiplier: 1.1
	},
	{
		item: "Text Color",
		cost: 15000,
		unlock: 400000,
		totalPointsUnlock: false,
		effect: "upgrades.theme.textColor = 'rgb('+rand(0, 255)+', '+rand(0, 255)+', '+rand(0, 255)+')';",
		priceMultiplier: 1.1
	},
	{
		item: "Rainbow Background",
		cost: 150000,
		unlock: 1000000,
		totalPointsUnlock: false,
		effect: "upgrades.theme.fadeBackground = true; document.getElementById('shop-'+4).parentElement.removeChild(document.getElementById('shop-'+4));",
		priceMultiplier: 0
	},
	{
		item: "Rainbow Text",
		cost: 100000,
		unlock: 750000,
		totalPointsUnlock: false,
		effect: "upgrades.theme.rainbowText = true; document.getElementById('shop-'+5).parentElement.removeChild(document.getElementById('shop-'+5));",
		priceMultiplier: 0
	},
	{
		item: "Victory",
		cost: 25000000,
		unlock: 25000000,
		totalPointsUnlock: true,
		effect: "gameOver();",
		priceMultiplier: 0
	}
];
var upgrades = {
	multiplier: 1,
	cursors: 0,
	cursorSpeed: 1,
	echo: 0,
	stats: false,
	theme: {
		textColor: "#000000",
		rainbowText: false,
		fadeBackground: false
	}
};
var stats = [
	{
		title: "Points Earned",
		value: "nwc(Math.round(totalPoints))",
		min: 0
	},
	{
		title: "Next Milestone",
		value: "(milestones.length > currentMilestone+1 ? nwc(milestones[currentMilestone+1]) : '---------')",
		min: 0
	},
	{
		title: "Multiplier",
		value: "upgrades.multiplier",
		min: 1.5
	},
	{
		title: "Auto Cursors",
		value: "upgrades.cursors",
		min: 1
	},
	{
		title: "Auto Cursor Speed",
		value: "upgrades.cursorSpeed",
		min: 2
	},
	{
		title: "Mouse Echos",
		value: "upgrades.echo",
		min: 1
	},
	{
		title: "Time Played",
		value: "formatTimeNumber((Date.now()-startTime)/1000, false, true)",
		min: 0
	}
];
var autoCursors = {
	path: [],
	index: 0,
	direction: 1,
	cursors: []
};
var fadeBackground = {
	currentColor: {
		r: 255,
		g: 255,
		b: 255
	},
	destinationColor: {
		r: 255,
		g: 255,
		b: 255
	}
};
var origin = {
	x: Math.round(canvas.width / 2),
	y: 75
};
var tolerance = 15;
var speed = tolerance / 2;

var pointAnimations = [];

initShop();
initStats();
changeBackground("#FFFFFF");

var lastFrame = performance.now();
function mainLoop(timestamp) {
	var delta = (timestamp - lastFrame) / 1000;
	lastFrame = timestamp;
	window.requestAnimationFrame(mainLoop);
	if (gameRunning) {
		handleCanvasAnimations(delta);
		handleFadeBackground(delta);
		handleAutoCursors(delta);
		updateStats();
		updateMilestone();
		handleConfetti(delta);
		if (Date.now() - pointsPerSecondResetTime > 1000) {
			pointsPerSecondResetTime = Date.now();
			document.getElementById("pointsPerSecond").innerText = nwc(Math.floor(pointsPerSecond));
			pointsPerSecond = 0;
		}
	}
}
window.requestAnimationFrame(mainLoop);

window.onmousemove = function(e) {
	var newMouse = {
		x: e.clientX,
		y: e.clientY
	};
	mouseMove(newMouse);
};

window.addEventListener(
	"touchmove",
	function(e) {
		var newMouse = {
			x: e.touches[0].clientX,
			y: e.touches[0].clientY
		};
		mouseMove(newMouse);
		e.preventDefault();
	},
	{
		passive: false
	}
);

function mouseMove(newMouse) {
	if (lastMouse.x == -1 || lastMouse.y == -1) {
		lastMouse = newMouse;
	}
	var points = getDistance(lastMouse.x, lastMouse.y, newMouse.x, newMouse.y);
	if (points < 50) {
		return;
	}
	lastMouse = newMouse;
	for (var i = 0; i < upgrades.echo + 1; i++) {
		var deviation = {
			x: rand(-20 * i, 20 * i),
			y: rand(-20 * i, 20 * i)
		};
		givePoints(newMouse.x + deviation.x, newMouse.y + deviation.y, points, true);
	}
}

window.onmouseout = function() {
	lastMouse = {
		x: -1,
		y: -1
	};
};

function givePoints(x, y, points) {
	points *= upgrades.multiplier;
	var rads = Math.atan2(y - origin.y, x - origin.x);
	pointAnimations.push({
		text: "+" + nwc(Math.floor(points)),
		color: upgrades.theme.rainbowText ? "rgb(" + rand(0, 255) + ", " + rand(0, 255) + ", " + rand(0, 255) + ")" : upgrades.theme.textColor,
		x: Math.round(x),
		y: Math.round(y),
		dx: -Math.cos(rads),
		dy: -Math.sin(rads),
		pointValue: points
	});
}

function handleCanvasAnimations(delta) {
	context.clearRect(0, 0, canvas.width, canvas.height);
	for (var i = pointAnimations.length - 1; i >= 0; i--) {
		var item = pointAnimations[i];
		var end = 0;
		if (item.x < origin.x - tolerance || item.x > origin.x + tolerance) {
			item.x += speed * item.dx * delta * 60;
		} else {
			end++;
		}
		if (item.y < origin.y - tolerance || item.y > origin.y + tolerance) {
			item.y += speed * item.dy * delta * 60;
		} else {
			end++;
		}
		text(item.text, item.x, item.y, item.color);
		if (end === 2) {
			addPoints(item.pointValue);
			pointAnimations.splice(i, 1);
		}
	}
}

function text(t, x, y, color) {
	context.fillStyle = color;
	context.fillText(t, Math.round(x), Math.round(y));
}

function addPoints(p) {
	p = Math.round(p);
	points += p;
	totalPoints += p;
	pointsPerSecond += p;
	updateShop();
	document.getElementById("points").innerText = nwc(Math.floor(points));
}

function handleFadeBackground(delta) {
	if (!upgrades.theme.fadeBackground) {
		return;
	}
	var cc = fadeBackground.currentColor;
	var dc = fadeBackground.destinationColor;
	if (Math.floor(cc.r) == Math.floor(dc.r) && Math.floor(cc.g) == Math.floor(dc.g) && Math.floor(cc.b) == Math.floor(dc.b)) {
		fadeBackground.destinationColor = {
			r: rand(50, 255),
			g: rand(50, 255),
			b: rand(50, 255)
		};
	} else {
		if (cc.r < dc.r) cc.r += delta * 60;
		if (cc.r > dc.r) cc.r -= delta * 60;
		if (cc.g < dc.g) cc.g += delta * 60;
		if (cc.g > dc.g) cc.g -= delta * 60;
		if (cc.b < dc.b) cc.b += delta * 60;
		if (cc.b > dc.b) cc.b -= delta * 60;
	}
	changeBackground("rgb(" + Math.round(cc.r) + ", " + Math.round(cc.g) + ", " + Math.round(cc.b) + ")");
}

function changeBackground(color) {
	var elems = document.getElementsByClassName("background");
	for (var i = 0; i < elems.length; i++) {
		elems[i].style.backgroundColor = color;
	}
}

function handleAutoCursors(delta) {
	if (upgrades.cursors == 0) {
		return;
	}
	while (autoCursors.cursors.length < upgrades.cursors) {
		var img = document.createElement("img");
		img.className = "autoCursor";
		img.style.position = "absolute";
		img.style.zIndex = 10;
		img.src = "mousepoint/cursor.png";
		document.body.appendChild(img);
		var index = rand(0, autoCursors.path.length - 1);
		autoCursors.cursors.push({
			x: autoCursors.path[index].x,
			y: autoCursors.path[index].y,
			elem: img,
			index: index,
			direction: 1
		});
	}
	for (var i = 0; i < autoCursors.cursors.length; i++) {
		var c = autoCursors.cursors[i];
		if (c.index >= autoCursors.path.length) {
			c.index = 1;
		}
		var rad = Math.atan2(autoCursors.path[c.index].y - c.y, autoCursors.path[c.index].x - c.x);
		for (var k = 0; k < 10 * upgrades.cursorSpeed; k++) {
			if (c.x < autoCursors.path[c.index].x - 2 || c.x > autoCursors.path[c.index].x + 2) {
				c.x += Math.cos(rad) * delta * 60;
			}
			if (c.y < autoCursors.path[c.index].y - 2 || c.y > autoCursors.path[c.index].y + 2) {
				c.y += Math.sin(rad) * delta * 60;
			}
			if (c.x > autoCursors.path[c.index].x - 5 && c.x < autoCursors.path[c.index].x + 5 && c.y > autoCursors.path[c.index].y - 5 && c.y < autoCursors.path[c.index].y + 5) {
				givePoints(c.x, c.y, autoCursors.path[c.index].points);
				c.index += c.direction;
				if (c.index >= autoCursors.path.length || c.index < 0) {
					c.direction *= -1;
					c.index += c.direction * 3;
				}
				break;
			}
		}
		c.elem.style.left = c.x + "px";
		c.elem.style.top = c.y + "px";
	}
}

function initShop() {
	var shopTable = document.getElementById("shopTable");
	shopTable.innerHTML = "";
	for (var i = 0; i < shop.length; i++) {
		var tr = document.createElement("tr");
		tr.id = "shop-" + i;
		tr.style.display = "none";
		tr.innerHTML = "<th class='name'>" + shop[i].item + "</th><td class='cost'>" + nwc(shop[i].cost) + "</td><td><button class='buy'>Buy</button></td>";
		shopTable.appendChild(tr);
		tr.getElementsByClassName("buy")[0].onclick = function() {
			if (Date.now() - newItemDelay < 1000) {
				return;
			}
			var elem = this.parentElement.parentElement;
			var index = parseInt(elem.id.replace("shop-", ""), 10);
			if (points < shop[index].cost) {
				return;
			}
			points -= shop[index].cost;
			document.getElementById("points").innerText = nwc(Math.floor(points));
			eval(shop[index].effect);
			if (shop[index].priceMultiplier == 0) {
				elem.parentElement.removeChild(elem);
			} else {
				shop[index].cost = Math.round(shop[index].cost * shop[index].priceMultiplier);
				elem.getElementsByClassName("cost")[0].innerText = nwc(shop[index].cost);
			}
			updateShop();
			updateStats();
		};
	}
}

function updateShop() {
	for (var i = 0; i < shop.length; i++) {
		var elem = document.getElementById("shop-" + i);
		if (elem != null) {
			if (!shop[i].unlocked && ((shop[i].totalPointsUnlock && totalPoints >= shop[i].unlock) || (!shop[i].totalPointsUnlock && points >= shop[i].unlock))) {
				shop[i].unlocked = true;
				newItemDelay = Date.now();
				elem.style.display = "";
				document.getElementById("shop").style.display = "";
				document.getElementById("shopExpanded").style.display = "";
				if (shopExpandedTimeout) {
					clearTimeout(shopExpandedTimeout);
				}
				shopExpandedTimeout = setTimeout(function() {
					document.getElementById("shopExpanded").style.display = "none";
				}, 5000);
			}
			if (points >= shop[i].cost) {
				elem.getElementsByClassName("buy")[0].disabled = false;
			} else elem.getElementsByClassName("buy")[0].disabled = true;
		}
	}
}

function initStats() {
	var statsTable = document.getElementById("statsTable");
	statsTable.innerHTML = "";
	for (var i = 0; i < stats.length; i++) {
		var tr = document.createElement("tr");
		tr.id = "stat-" + i;
		tr.style.display = "none";
		tr.innerHTML = "<th>" + stats[i].title + "</th><td class='value'>" + eval(stats[i].value) + "</td>";
		statsTable.appendChild(tr);
	}
}

function updateStats() {
	for (var i = 0; i < stats.length; i++) {
		var tr = document.getElementById("stat-" + i);
		tr.getElementsByClassName("value")[0].innerText = eval(stats[i].value);
		if (!stats[i].revealed && (stats[i].min == 0 || stats[i].min <= eval(stats[i].value))) {
			stats[i].revealed = true;
			tr.style.display = "";
		}
	}
}

function gameOver() {
	document.getElementById("gameTime").innerText = formatTimeNumber((Date.now() - startTime) / 1000, false, true);
	document.getElementById("gamePoints").innerText = nwc(Math.floor(totalPoints));
	document.getElementById("gameOver").style.display = "";
	upgrades.theme.fadeBackground = true;
	gameRunning = false;
}

function updateMilestone() {
	if (milestones.length <= currentMilestone) {
		return;
	}

	if (milestones[currentMilestone + 1] <= totalPoints) {
		document.getElementById("stats").style.display = "";
		currentMilestone++;
		document.getElementById("milestoneAchieved").style.display = "";
		var hElem = document.getElementById("milestoneAchieved");
		var spawner = {
			x: hElem.offsetLeft + hElem.clientWidth / 2,
			y: hElem.offsetTop + hElem.clientHeight / 2
		};
		for (var i = 0; i < 5 + (currentMilestone + 1) * 3; i++) {
			var ico = document.createElement("i");
			ico.className = "fa fa-star milestoneStar";
			ico.style.display = "none";
			ico.style.left = spawner.x + "px";
			ico.style.top = spawner.y + "px";
			ico.style.fontSize = rand(50, 100) + "px";
			document.body.appendChild(ico);
			milestoneConfetti.push({
				x: spawner.x,
				y: spawner.y,
				sleep: Date.now() + i * 50,
				dx: rand(-2 * (i % 10), 2 * (i % 10)),
				dy: rand(-1, -6),
				elem: ico,
				hidden: true
			});
		}
	}
}

function handleConfetti(delta) {
	for (var i = milestoneConfetti.length - 1; i >= 0; i--) {
		if (milestoneConfetti[i].hidden && milestoneConfetti[i].sleep < Date.now()) {
			milestoneConfetti[i].hidden = false;
			milestoneConfetti[i].elem.style.display = "";
		}
		if (!milestoneConfetti[i].hidden) {
			milestoneConfetti[i].x += milestoneConfetti[i].dx * delta * 60;
			milestoneConfetti[i].y += milestoneConfetti[i].dy * delta * 60;
			milestoneConfetti[i].dy += 0.1 * delta * 60;
		}
		milestoneConfetti[i].elem.style.left = milestoneConfetti[i].x + "px";
		milestoneConfetti[i].elem.style.top = milestoneConfetti[i].y + "px";

		if (milestoneConfetti[i].y > window.innerHeight + 100) {
			document.body.removeChild(milestoneConfetti[i].elem);
			milestoneConfetti.splice(i, 1);
		}
		if (milestoneConfetti.length == 0) {
			document.getElementById("milestoneAchieved").style.display = "none";
		}
	}
}

window.onresize = function() {
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;
	origin = {
		x: Math.round(canvas.width / 2),
		y: 75
	};
	for (var i = 0; i < pointAnimations.length; i++){
		addPoints(pointAnimations[i].pointValue);
	}
	pointAnimations = [];
	generateAutoCursorPath();
};
window.onresize();

function generateAutoCursorPath() {
	var previous = {
		x: 0,
		y: 0
	};
	autoCursors.path = [];
	for (var i = 0; i < 100; i++) {
		var pos = {
			x: rand(50, window.innerWidth-50),
			y: rand(50, window.innerHeight-50)
		};
		autoCursors.path.push({
			x: pos.x,
			y: pos.y,
			points: getDistance(previous.x, previous.y, pos.x, pos.y)
		});
		previous = pos;
	}
}

document.getElementById("stats").ontouchstart = function(){
	this.style.zIndex = 101;
};

document.getElementById("stats").ontouchend = function(){
	this.style.zIndex = "";
};
