function rand(min, max){
	min = parseInt(min, 10);
	max = parseInt(max, 10);
	if (max < min){
		var temp = max;
		max = min;
		min = temp;
	}
	return Math.floor(Math.random()*(max-min+1))+min;
}

function nwc(x){
	return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function getProperty(val, def){
	if (isDefined(val))
		return val;
	return def;
}

function isDefined(obj){
	if (typeof obj === "undefined")
		return false;
	return true;
}

function isArray(arr){
	if (isDefined(arr) && arr.constructor === Array)
		return true;
	return false;
}

function shuffle(arr){
	var item;
	var index;
	for (var i = arr.length-1; i >= 0; i--){
		index = rand(0, i);
		item = arr[i];
		arr[i] = arr[index];
		arr[index] = item;
	}
}

function randFromList(list){
	return list[rand(0, list.length-1)];
}

function copy(obj){
	return JSON.parse(JSON.stringify(obj));
}

function getDistance(x1, y1, x2, y2){
	return Math.sqrt(Math.pow(x2-x1, 2)+Math.pow(y2-y1, 2));
}

function sign(num){
	if (num >= 0)
		return 1;
	return -1;
}

function isInside(x, y, boxX, boxY, boxXSize, boxYSize){
	if (x > boxX && x <= boxX+boxXSize && y > boxY && y <= boxY+boxYSize)
		return true;
	return false;
}

function formatTimeText(seconds, includeAll, showSeconds){
	var string = "";
	var days = Math.floor(seconds/86400);
	var hours = Math.floor(seconds%86400/3600);
	var minutes = Math.floor(seconds%3600/60);
	seconds = seconds % 60;
	if (includeAll || days > 0)
		string += days+" Days, ";
	if (includeAll || hours > 0)
		string += hours+" Hours, ";
	if (showSeconds){
		if (includeAll || minutes > 0)
			string += minutes+" Minutes, ";
		string += seconds+" Seconds";
	}
	else
		string += minutes+" Minutes";
	return string;
}

function formatTimeNumber(seconds, includeAll, showSeconds){
	var string = "";
	var days = Math.floor(seconds/86400);
	var hours = Math.floor(seconds%86400/3600);
	var minutes = Math.floor(seconds%3600/60);
	seconds = Math.floor(seconds % 60);
	if (includeAll || days > 0)
		string += (days > 9 ? days : "0"+days)+":";
	if (includeAll || hours > 0)
		string += (hours > 9 ? hours : "0"+hours)+":";
	if (showSeconds){
		if (includeAll || minutes > 0)
			string += (minutes > 9 ? minutes : "0"+minutes)+":";
		string += (seconds > 9 ? seconds : "0"+seconds);
	}
	else
		string += (minutes > 9 ? minutes : "0"+minutes);
	return string;
}