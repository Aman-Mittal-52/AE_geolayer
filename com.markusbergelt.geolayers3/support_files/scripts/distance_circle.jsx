//This script generates a circular shape whose radius represents the ground distance to a specific point on the map
#target AfterEffects
(function () {
	const activeComp = app.project.activeItem;

	if (!activeComp || !(activeComp instanceof CompItem)) return alert("Please select a Composition");

	const geopos = getGeopos(activeComp);

	if (!geopos) return alert("Please open Composition that contains a Mapcomp");

	const suggestedRadius = 1;

	geolayers3.modalEditObject(
		{ "Radius (km)": suggestedRadius },
		function (err, editObj) {
			if (err) return;
			try {
				app.beginUndoGroup("Create Distance Circle");
				const radius = editObj["Radius (km)"] || suggestedRadius;
				createSetup(radius, activeComp, geopos);
				app.endUndoGroup();
			} catch (error) {
				alert("An error occurred: " + error.message);
			}
		},
		{
			title: "Draw Distance Cicle",
			message:
				"This script generates a circular shape whose radius represents the ground distance to a specific point on the map. Center and Radius can be changed in the Effect Controls of the created layer.",
		}
	);

	function getGeopos(activeComp) {
		const helperLayer = activeComp.layers.addNull();
		const geopos = geolayers3.getLayersGeoPosition(helperLayer);
		helperLayer.source.remove();
		return geopos;
	}

	function createSetup(radius, activeComp, geopos) {

		var units = ["Kilometers", "Meters", "Miles", "Yards"];
		var unitMults = [0.001, 1, 0.000621371, 1.09361];

		var anchorLayer = geolayers3.getMapcompAnchor(activeComp)
		var distLayer = activeComp.layers.addShape();
		distLayer.parent = anchorLayer;
		distLayer.name = "Distance Radius";
		distLayer.threeDLayer = true;
		var latEff = distLayer.property("ADBE Effect Parade").addProperty("ADBE Angle Control");
		latEff.name = "Latitude";
		latEff.property("ADBE Angle Control-0001").setValue(geopos[1]);
		var lonEff = distLayer.property("ADBE Effect Parade").addProperty("ADBE Angle Control");
		lonEff.name = "Longitude";
		lonEff.property("ADBE Angle Control-0001").setValue(geopos[0]);
		try {
			var unitEff = distLayer.property("ADBE Effect Parade").addProperty("ADBE Dropdown Control");
			unitEff.property(1).setPropertyParameters(units);
			distLayer.property("ADBE Effect Parade").property(distLayer.property("ADBE Effect Parade").numProperties).name = "Unit";
		} catch (e) { }
		var distEff = distLayer.property("ADBE Effect Parade").addProperty("ADBE Slider Control");
		distEff.name = "Radius";
		distEff.property("ADBE Slider Control-0001").setValue(radius);
		var numVerticiesEff = distLayer.property("ADBE Effect Parade").addProperty("ADBE Slider Control");
		numVerticiesEff.name = "Number of Verticies";
		numVerticiesEff.property("ADBE Slider Control-0001").setValue(36);
		distLayer.property("ADBE Transform Group").property("ADBE Scale").setValue([400, 400, 400]);
		distLayer.property("ADBE Transform Group").property("ADBE Position").dimensionsSeparated = false
		var shapeGroup = distLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Shape - Group");
		shapeGroup.name = "Distance Circle Path";
		shapeGroup.property("ADBE Vector Shape").expression = "var lat = effect(\"Latitude\")(1).value;\r\nvar lon = effect(\"Longitude\")(1).value;\r\ntry{\r\nvar unitIndex = effect(\"Unit\")(1).value;\r\n}catch(e){\r\n\tvar unitIndex = 1\r\n}\r\nvar radius = effect(\"Radius\")(1).value;\r\nvar numPoints = Math.min(360, effect(\"Number of Verticies\")(1).value);\r\nvar layerScale = thisLayer.transform.scale.value[1];\r\n\r\nvar mapSize = 262144;\r\nvar unitMult = (" + JSON.stringify(unitMults) + ")[unitIndex-1]\r\n\r\nvar Clip = function (n, minValue, maxValue) {\r\n\treturn Math.min(Math.max(n, minValue), maxValue);\r\n}\r\nvar LatToPixelY = function (latitude) {\r\n\tvar min_lat = -85.05112878;\r\n\tvar max_lat = 85.05112878;\r\n\tlatitude = Clip(latitude, min_lat, max_lat);\r\n\tvar sinLatitude = Math.sin(latitude * Math.PI / 180);\r\n\tvar y = 0.5 - Math.log((1 + sinLatitude) / (1 - sinLatitude)) / (4 * Math.PI);\r\n\tvar pixelY = y * mapSize;\r\n\tpixelY = Clip(pixelY, 0, mapSize - 1);\r\n\treturn pixelY\r\n}\r\nvar LonToPixelX = function (longitude) {\r\n\tvar x = (longitude + 180) / 360;\r\n\tvar pixelX = x * mapSize /*+ 0.5*/;\r\n\treturn pixelX\r\n}\r\nvar LatLongToPixelXY = function (latitude, longitude) {\r\n\treturn [LonToPixelX(longitude), LatToPixelY(latitude)];\r\n}\r\n\r\nvar centerPixel = LatLongToPixelXY(lat, lon);\r\n\r\nvar generateCircularPoints = function (centerLat, centerLng, radius, numPoints) {\r\n\tvar earthRadius = 6371000; // Radius of the Earth in meters\r\n\tvar centerLatRad = centerLat * (Math.PI / 180);\r\n\tvar centerLngRad = centerLng * (Math.PI / 180);\r\n\tvar angularDistance = radius / earthRadius;\r\n\r\n\tvar points = [];\r\n\r\n\tfor (var i = 0; i < numPoints; i++) {\r\n\t\tvar bearing = (2 * Math.PI * i) / numPoints; // Bearing in radians\r\n\r\n\t\tvar pointLatRad = Math.asin(\r\n\t\t\tMath.sin(centerLatRad) * Math.cos(angularDistance) +\r\n\t\t\tMath.cos(centerLatRad) * Math.sin(angularDistance) * Math.cos(bearing)\r\n\t\t);\r\n\r\n\t\tvar pointLngRad =\r\n\t\t\tcenterLngRad +\r\n\t\t\tMath.atan2(\r\n\t\t\t\tMath.sin(bearing) * Math.sin(angularDistance) * Math.cos(centerLatRad),\r\n\t\t\t\tMath.cos(angularDistance) - Math.sin(centerLatRad) * Math.sin(pointLatRad)\r\n\t\t\t);\r\n\r\n\t\tvar pointLat = pointLatRad * (180 / Math.PI);\r\n\t\tvar pointLng = pointLngRad * (180 / Math.PI);\r\n\r\n\t\tvar x = LonToPixelX(pointLng)\r\n\t\tvar y = LatToPixelY(pointLat)\r\n\r\n\t\tpoints.push([(x - centerPixel[0]) * 100 / layerScale, (y - centerPixel[1]) * 100 / layerScale]);\r\n\t}\r\n\r\n\treturn points;\r\n}\r\n\r\ncreatePath(generateCircularPoints(lat, lon, radius / unitMult, numPoints), [], [], true)";
        var strokeGroup = distLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Graphic - Stroke");
        strokeGroup.name = "Stroke";
        strokeGroup.property("ADBE Vector Stroke Color").setValue([0, 0, 0, 1]);
        strokeGroup.property("ADBE Vector Stroke Width").setValue(1);
		var fillGroup = distLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        fillGroup.name = "Fill";
		fillGroup.property("ADBE Vector Fill Color").setValue([1, 1, 1, 1]);
		distLayer.property("ADBE Transform Group").property("ADBE Position").expression = "var lat = effect(\"Latitude\")(1).value\r\nvar lon = effect(\"Longitude\")(1).value\r\nvar mapSize = Math.pow(2, 18);\r\n\r\nvar Clip = function (n, minValue, maxValue) {\r\n\treturn Math.min(Math.max(n, minValue), maxValue);\r\n}\r\nvar LatToPixelY = function (latitude) {\r\n\tvar min_lat = -85.05112878;\r\n\tvar max_lat = 85.05112878;\r\n\tlatitude = Clip(latitude, min_lat, max_lat);\r\n\tvar sinLatitude = Math.sin(latitude * Math.PI / 180);\r\n\tvar y = 0.5 - Math.log((1 + sinLatitude) / (1 - sinLatitude)) / (4 * Math.PI);\r\n\tvar pixelY = y * mapSize /*+ 0.5*/;\r\n\tpixelY = Clip(pixelY, 0, mapSize - 1);\r\n\treturn pixelY\r\n}\r\nvar LonToPixelX = function (longitude) {\r\n\tvar x = (longitude + 180) / 360;\r\n\tvar pixelX = x * mapSize /*+ 0.5*/;\r\n\treturn pixelX\r\n}\r\nvar LatLongToPixelXY = function (latitude, longitude) {\r\n\treturn [LonToPixelX(longitude), LatToPixelY(latitude)];\r\n}\r\n\r\nLatLongToPixelXY(lat, lon)";
		distLayer.selected = true;
	}
})();