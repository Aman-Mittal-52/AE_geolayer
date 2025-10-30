//This Script will create a Composition with a 3D Floor layer a camera that matches the Mapcomps animation
#target AfterEffects
(function () {
	const activeComp = app.project.activeItem;

		if (!activeComp || !(activeComp instanceof CompItem)) return alert("Please select a Composition");

		const geopos = getGeopos(activeComp);

		if (!geopos) return alert("Please open Composition that contains a Mapcomp");

		const suggestedName = geolayers3.utils.getUniqueCompName("3D Scene");

		geolayers3.modalEditObject(
			{ "Name": suggestedName },
			function (err, editObj) {
				if (err) return;
				try {
					app.beginUndoGroup("Create 3D Scene");
					const sceneName = editObj["Name"] || suggestedName;
					createSetup(sceneName, activeComp, geopos);
					app.endUndoGroup();
				} catch (error) {
					alert("An error occurred: " + error.message);
				}
			},
			{
				title: "Create 3D Scene",
				message:
					"This Script will create a Composition with a camera that matches the Mapcomps animation.",
			}
		);

		function getGeopos(activeComp) {
			const helperLayer = activeComp.layers.addNull();
			const geopos = geolayers3.getLayersGeoPosition(helperLayer);
			helperLayer.source.remove();
			return geopos;
		}
		
		function createSetup(sceneName, activeComp, geopos) {
			const refLayer = createRefLayer(activeComp, geopos, sceneName);
			const containingComp = refLayer.containingComp;
			const sceneComp = createAndAddSceneComp(sceneName, containingComp);
			createFloorLayer(sceneComp);
			createCamera(sceneComp, containingComp, refLayer);
            createHelpText(
				sceneComp,
				"Feel free to place any 3D layers and objects inside this comp or use 3D Effects that support After Effects cameras.\n\nThe camera matches your Mapcomp animation.\n\nUse the Effect Controls of the \"" +
				refLayer.name +
				"\" layer in your Mapcomps' containing Comp to change the position and scale of your 3D Scene on the map.\n\nLearn more: https://youtu.be/NDqpEe3G2yc"
			);
		}
		
		function createAndAddSceneComp(sceneName, containingComp) {
			const sceneComp = app.project.items.addComp(
				sceneName,
				Math.round(containingComp.width * containingComp.pixelAspect),
				containingComp.height,
				1,
				containingComp.duration,
				containingComp.frameRate
			);
			const sceneCompLayer = containingComp.layers.add(sceneComp, sceneComp.duration);
			sceneCompLayer.inPoint = 0;
			return sceneComp;
		}
		
		function createRefLayer(activeComp, geopos, sceneName) {
			const refLayer = geolayers3.addLabel(activeComp, { id: null }, { lat: geopos[1], lon: geopos[0] });
			refLayer.inPoint = 0;
			refLayer.name = sceneName + " Origin (Pinned)";
			refLayer.threeD = true;
			refLayer.property("ADBE Effect Parade").property("Scale with Map").property(1).setValue(true);
			refLayer.property("ADBE Effect Parade").property("Rotate with Map").property(1).setValue(true);
			return refLayer;
		}
		
		function createCamera(comp, containingComp, refLayer) {
			const cam = comp.layers.addCamera("Mapcomp Camera", [comp.width / 2, comp.height / 2]);
			cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
			cam.property("ADBE Transform Group").property("ADBE Position").dimensionsSeparated = false;
			cam.property("ADBE Transform Group").property("ADBE Position").setValue([960, 540, 0]);
			cam.property("ADBE Transform Group").property("ADBE Orientation").setValue([0, 0, 0]);
			cam.property("ADBE Transform Group").property("ADBE Rotate X").setValue(0);
			cam.selected = false;
			cam.property("ADBE Transform Group").property("ADBE Position").expression =
				'//GEOlayers 3 expression\r\nvar containingCompName = "' +
				containingComp.name +
				'";\r\nvar refLayerName = "' +
				refLayer.name +
				'";\r\n\r\nvar refLayer = null;\r\ntry{\r\n\trefLayer = comp(containingCompName).layer(refLayerName);\r\n}catch(e){}\r\nif(!refLayer) refLayer = comp(containingCompName).layer(refLayerName.replace(" (Pinned)", ""));\r\nvar origin = refLayer.fromWorld([thisComp.width/2,thisComp.height/2,-cameraOption.zoom]);\r\n\r\n[thisComp.width/2, thisComp.height/2, 0] + origin';
			cam.property("ADBE Transform Group").property("ADBE Orientation").expression =
				'//GEOlayers 3 expression\r\nvar containingCompName = "' +
				containingComp.name +
				'";\r\nvar refLayerName = "' +
				refLayer.name +
				'";\r\n\r\nvar refLayer = null;\r\ntry{\r\n\trefLayer = comp(containingCompName).layer(refLayerName);\r\n}catch(e){}\r\nif(!refLayer) refLayer = comp(containingCompName).layer(refLayerName.replace(" (Pinned)", ""));\r\n[0, 0, -refLayer.transform.orientation.value[2]]';
			cam.property("ADBE Transform Group").property("ADBE Rotate X").expression =
				'//GEOlayers 3 expression\r\nvar containingCompName = "' +
				containingComp.name +
				'";\r\nvar refLayerName = "' +
				refLayer.name +
				'";\r\n\r\nvar refLayer = null;\r\ntry{\r\n\trefLayer = comp(containingCompName).layer(refLayerName);\r\n}catch(e){}\r\nif(!refLayer) refLayer = comp(containingCompName).layer(refLayerName.replace(" (Pinned)", ""));\r\n-refLayer.transform.orientation.value[0];\r\n';
			return cam
			}
		
		function createFloorLayer(comp) {
			const floorLayer = comp.layers.addShape();
			floorLayer.name = "Floor";
			floorLayer.threeDLayer = true;
			const vecGroup = floorLayer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
			vecGroup.name = "Rectangle";
			vecGroup.property(2).addProperty("ADBE Vector Shape - Rect");
			vecGroup.property(2).property(1).name = "Rectangle Path";
			vecGroup
				.property(2)
				.property(1)
				.property("ADBE Vector Rect Size")
				.setValue([comp.height / 2, comp.height / 2]);
			vecGroup.property(2).addProperty("ADBE Vector Graphic - Fill");
			vecGroup.property(2).property(2).property("ADBE Vector Fill Color").setValue([0.5, 0.5, 0.5]);
			floorLayer.selected = false;
			return floorLayer
		}
		
		function createHelpText(comp, text) {
			const fontSize = Math.floor(Math.min(comp.height, comp.width) / 35);
			const txtLayer = comp.layers.addBoxText([Math.floor(comp.width * 0.8), Math.floor(comp.height * 0.8)], text);
			txtLayer.name = "Help";
			txtLayer.guideLayer = true;
			const txtDocProp = txtLayer.property("ADBE Text Properties").property("ADBE Text Document");
			const txtDoc = txtDocProp.value;
			txtDoc.resetParagraphStyle();
			txtDoc.resetCharStyle();
			txtDoc.font = "Verdana";
			txtDoc.fontSize = fontSize;
			txtDoc.applyFill = true;
			txtDoc.fillColor = [1, 1, 1];
			txtDoc.applyStroke = true;
			txtDoc.strokeColor = [0, 0, 0];
			txtDoc.strokeWidth = fontSize / 10;
			txtDoc.strokeOverFill = false;
			txtDoc.justification = ParagraphJustification.LEFT_JUSTIFY;
			txtDoc.tracking = 0;
			if (parseFloat(app.version) >= 13.2) {
				txtDoc.verticalScale = 1;
				txtDoc.horizontalScale = 1;
				txtDoc.baselineShift = 0;
				txtDoc.tsume = 0;
			}
			if (parseFloat(app.version) >= 13.6) {
				txtDoc.leading = 36;
				txtDoc.autoLeading = true;
			}
			txtDocProp.setValue(txtDoc);
			txtLayer.property("ADBE Text Properties").property(3).property("ADBE Text Render Order").setValue(2);
			txtLayer
				.property("ADBE Transform Group")
				.property("ADBE Position")
				.setValue([Math.floor(comp.width / 2), Math.floor(comp.height / 2), 0]);
			txtLayer.selected = false;
			return txtLayer
		}
		
})();

