var lottieHelper = function() {
        function a(e, t, r) {
            for (var a = 0; a < r - t; a++) {
                var o = t;
                setTimeout(function() {
                    e.goToAndStop(o, !0), o++, e.currentFrame = o
                }, a / 25 * 1e3)
            }
        }
        return {
            animateFromTo: a,
            animateTo: function(e, t) {
                var r = e.currentFrame || 0;
                a(e, r, t)
            },
            loadAnimation: function(e) {
                var t = {
                    renderer: "svg",
                    loop: !1,
                    autoplay: !1
                };
                return angular.extend(t, e), lottie.loadAnimation(t)
            }
        }
    }(),
    canvasRenderer = {
        canvases: [],
        getNewCanvasId: function(e) {
            var r = 1;
            return String(r), this.canvases.forEach(function(e) {
                var t = e.canvas;
                r = Math.max(r, parseInt(t.id.substring(t.id.lastIndexOf("_") + 1, t.id.length)))
            }), r++, e + "_" + String(r)
        },
        createCanvas: function(e, t, r) {
            var a = document.createElement("canvas");
            a.height = t, a.width = e, a.id = this.getNewCanvasId(r);
            var o = {
                canvas: a,
                isBusy: !1
            };
            return this.canvases.push(o), o
        },
        getTileMergerWrapper: function(t) {
            var r;
            return this.canvases.forEach(function(e) {
                !e.isBusy && -1 < e.canvas.id.indexOf("tileMerger" + String(t)) && (r = e)
            }), r ? r.canvas.getContext("2d").clearRect(0, 0, r.canvas.width, r.canvas.height) : r = this.createCanvas(t, t, "tileMerger" + String(t)), r
        },
        mergeTilesPromise: function(e, t, r) {
            var a = getTileserverApi(r).getTileUri;
            if (r.tileSizeIn && 256 == r.tileSizeIn && 512 == r.tileSize) {
                var o = tileFinder.getHigherZoomleverQuads(e).map(function(e) {
                    return a(e)
                });
                return this.merge4x256TilesPromise(o, t, r.fileExtension)
            }
            return r.tileSizeIn && 512 == r.tileSizeIn && 1024 == r.tileSize ? (o = tileFinder.getHigherZoomleverQuads(e).map(function(e) {
                return a(e)
            }), this.merge4x512TilesPromise(o, t, r.fileExtension)) : r.tileSizeIn && 256 == r.tileSizeIn && 1024 == r.tileSize ? (o = [], tileFinder.getHigherZoomleverQuads(e).forEach(function(e) {
                tileFinder.getHigherZoomleverQuads(e).forEach(function(e) {
                    o.push(a(e))
                })
            }), this.merge16x256TilesPromise(o, t, r.fileExtension)) : new Promise(function(e, t) {
                t({
                    message: "tilemerger doesn't support in- and output constellation: " + String(r.tileSizeIn) + "px to " + String(r.tileSize) + "px."
                })
            })
        },
        merge4x256TilesPromise: function(e, t, r) {
            return this.mergeToNextZoomlevelPromise(e, t, r, 256)
        },
        merge16x256TilesPromise: function(e, a, o) {
            for (var n = this, i = [], t = 0; t < 4; t++) i.push(e.splice(0, 4));
            return new Promise(function(t, r) {
                Promise.all(i.map(function(e) {
                    return n.merge4x256TilesPromise(e, void 0, "png")
                })).then(function(e) {
                    n.merge4x512TilesPromise(e, a, o).then(function(e) {
                        t(e)
                    }).catch(function(e) {
                        r(e)
                    })
                }).catch(function(e) {
                    r(e.message)
                })
            })
        },
        merge4x512TilesPromise: function(e, t, r) {
            return this.mergeToNextZoomlevelPromise(e, t, r, 512)
        },
        mergeToNextZoomlevelPromise: function(e, n, i, s) {
            var t = this.getLoadedImagePromise,
                l = this.getTileMergerWrapper(2 * s);
            l.isBusy = !0;
            var p = l.canvas,
                c = p.getContext("2d"),
                u = "image/jpeg",
                m = 1;
            return i = i && -1 < i.toLowerCase().indexOf("png") ? (u = "image/png", m = void 0, "png") : "jpg", new Promise(function(a, o) {
                Promise.all(e.map(function(e) {
                    return t(e)
                })).then(function(e) {
                    c.drawImage(e[0], 0, 0), c.drawImage(e[1], s, 0), c.drawImage(e[2], 0, s), c.drawImage(e[3], s, s);
                    var t, r = p.toDataURL(u, m);
                    r ? n ? ((t = new stream.Readable).push(dataUriToBuffer(r)), t.push(null), fs.mkdirsSync(path.dirname(n + "." + i)), t.pipe(fs.createWriteStream(n + "." + i)).on("finish", function() {
                        l.isBusy = !1, a(n + "." + i)
                    }).on("error", function(e) {
                        l.isBusy = !1, o(e)
                    })) : (l.isBusy = !1, a(r)) : (l.isBusy = !1, o({
                        message: "canvas couldn't be rendered"
                    }))
                }).catch(function(e) {
                    l.isBusy = !1, o(e)
                })
            })
        },
        getLoadedImagePromise: function(a) {
            return new Promise(function(e, t) {
                var r = new Image;
                r.onload = function() {
                    e(r)
                }, r.onerror = function(e) {
                    t(e)
                }, r.src = a
            })
        }
    },
    getStartPathById = function(e) {
        var t;
        if (e = e || "default", preferences.startPaths && preferences.startPaths[e] && (t = preferences.startPaths[e]), !t && preferences.startPaths && preferences.startPaths.default && (t = preferences.startPaths.default), !t && preferences.startPaths)
            for (var r in preferences.startPaths) preferences.startPaths.hasOwnProperty(r) && (t = preferences.startPaths[r]);
        return t
    },
    AEfilePickerPromise = function(e, t, o, n, i) {
        return i = i || getStartPathById(n), new Promise(function(r, a) {
            csInterface.evalScript("mb_GEOlayers3.hostInterface.AEfilePicker(" + JSON.stringify(e) + "," + JSON.stringify(t) + "," + JSON.stringify(i) + "," + JSON.stringify(o) + ");", function(e) {
                try {
                    var t = JSON.parse(e)
                } catch (e) {}
                t && 0 === t.status ? (preferences.startPaths && (preferences.startPaths[n] = path.dirname(t.value instanceof Array ? t.value[0] : t.value)), r(t.value)) : a(t.value || new Error(gl.userCanceledTaskErrorMessage))
            })
        })
    },
    AEfolderPickerPromise = function(e, o, t) {
        return t = t || getStartPathById(o), new Promise(function(r, a) {
            csInterface.evalScript("mb_GEOlayers3.hostInterface.AEfolderPicker(" + JSON.stringify(e) + "," + JSON.stringify(t) + ");", function(e) {
                try {
                    var t = JSON.parse(e)
                } catch (e) {}
                t && 0 === t.status ? (preferences.startPaths && (preferences.startPaths[o] = t.value), r(t.value + path.sep)) : a(t.value || new Error(gl.userCanceledTaskErrorMessage))
            })
        })
    },
    AEsaveFilePickerPromise = function(e, t, l, p, r) {
        return r = r || getStartPathById(p), new Promise(function(i, s) {
            csInterface.evalScript("mb_GEOlayers3.hostInterface.AEsaveFilePicker(" + JSON.stringify(e) + "," + JSON.stringify(r) + "," + JSON.stringify(t) + "," + JSON.stringify(l) + ");", function(e) {
                try {
                    var t = JSON.parse(e)
                } catch (e) {}
                var r, a, o, n;
                t && 0 === t.status ? (r = t.value, l && -1 < l.indexOf(".") && (a = r, o = l.substring(l.lastIndexOf(".") + 1, l.length), n = a.lastIndexOf("."), r = a = a.lastIndexOf(path.sep) < n ? a.substring(0, n) + "." + o : a + "." + o), preferences.startPaths && (preferences.startPaths[p] = path.dirname(t.value)), i(r)) : s(t.value || new Error(gl.userCanceledTaskErrorMessage))
            })
        })
    },
    AEcolorPickerPromise = function(e) {
        return new Promise(function(r, a) {
            gl.isColorPickerOpen ? a("colorpicker allready open") : (gl.isColorPickerOpen = !0, csInterface.evalScript("mb_GEOlayers3.hostInterface.AEcolorPicker(" + JSON.stringify(e) + ");", function(e) {
                gl.isColorPickerOpen = !1;
                try {
                    var t = JSON.parse(e)
                } catch (e) {}
                t && 0 === t.status ? r(t.value) : a(t.description || new Error(gl.userCanceledTaskErrorMessage))
            }))
        })
    },
    keyCodes = {
        getKeyCode: function(e, t) {
            var r = this.keyCodes[e];
            return r ? r[t && (osIsWindows() ? "win" : "mac") || "uni"] : void 0
        },
        getUsedKeyCodesRegisterStr: function() {
            var e = [];
            for (var t in this.keyCodes) this.keyCodes.hasOwnProperty(t) && e.push(keyCodes.getKeyCode(t, !0));
            return JSON.stringify(e.map(function(e) {
                return {
                    keyCode: e
                }
            }))
        },
        keyCodes: {
            enter: {
                win: 13,
                mac: 36,
                uni: 13
            },
            backspace: {
                win: 8,
                mac: 51,
                uni: 8
            },
            delete: {
                win: 46,
                mac: 117,
                uni: 46
            },
            escape: {
                win: 27,
                mac: 53,
                uni: 27
            },
            arrowUp: {
                win: 38,
                mac: 126,
                uni: 38
            },
            arrowDown: {
                win: 40,
                mac: 125,
                uni: 40
            },
            arrowLeft: {
                win: 37,
                mac: 123,
                uni: 37
            },
            arrowRight: {
                win: 39,
                mac: 124,
                uni: 39
            }
        }
    },
    geojsonHelpers = function() {
        function t(t) {
            if (t.properties instanceof Object && (!t.properties.coordTimes || !D(t.properties.coordTimes)))
                if (t.properties.coordTime && D(t.properties.coordTime)) t.properties.coordTimes = t.properties.coordTime;
                else {
                    var e = [null, null, null, null, null, null, null, null];
                    for (var r in t.properties) t.properties.hasOwnProperty(r) && ("COORDTIME" == r.toUpperCase().trim() ? e[0] = r : "COORDINATETIME" == r.toUpperCase().trim() ? e[1] = r : "COORDINATE TIME" == r.toUpperCase().trim() ? e[2] = r : -1 < r.toUpperCase().indexOf("COORDTIME") ? e[3] = r : -1 < r.toUpperCase().indexOf("COORDINATETIME") ? e[4] = r : -1 < r.toUpperCase().indexOf("COORDINATE TIME") ? e[5] = r : "TIME" == r.toUpperCase().trim() ? e[6] = r : -1 < r.toUpperCase().indexOf("TIME") && (e[7] = r));
                    e.forEach(function(e) {
                        e && !t.properties.coordTimes && D(t.properties[e]) && (t.properties.coordTimes = t.properties[e])
                    })
                }
        }

        function r(e) {
            if (e.properties instanceof Object)
                for (var t in e.properties) e.properties.hasOwnProperty(t) && (0 != t.indexOf(" ") && t.lastIndexOf(" ") != t.length - 1 || (e.properties[t.trim()] = e.properties[t], delete e.properties[t]))
        }

        function n(e, t) {
            return !t && e.bbox instanceof Array || (e.bbox = convertBBox.xymmToGEOJSON(H(e))), e.bbox
        }

        function i(e) {
            for (var t in e.properties) {
                var r = t.toUpperCase();
                if (e.properties.hasOwnProperty(t) && (-1 < r.indexOf("TIME") || -1 < r.indexOf("DATE")) && N(e.properties[t])) return t
            }
            return !1
        }

        function s(e, t) {
            return N(e.properties[t || i(e)])
        }

        function e(r, a) {
            var o = 1 / 0,
                n = -1 / 0,
                e = r.map(function(e) {
                    a = a || i(r[0]);
                    var t = s(e, a);
                    return o = Math.min(t, o), n = Math.max(t, n), t
                });
            return o !== n ? e.map(function(e) {
                return (e - o) / (n - o) * 100
            }) : null
        }

        function l(e) {
            return e && e.properties && e.properties.GEOlayersTimingProp
        }

        function a(r, a) {
            var o = l(r[0]) && e(r, l(r[0]));
            o ? r.forEach(function(e, t) {
                !a && void 0 !== e.properties.GEOlayersFeatureTimePercentage || (e.properties.GEOlayersFeatureTimePercentage = o[t])
            }) : r.forEach(function(e, t) {
                e.properties.GEOlayersFeatureTimePercentage = t / (r.length - 1) * 100
            })
        }

        function o(e, t) {
            return t = t || B(e), e && e.properties && D(e.properties.coordTimes) && e.properties.coordTimes.length === t.length
        }

        function u(e, t) {
            return e.filter(function(e) {
                return !!z(e, t)
            })
        }

        function c(e) {
            return e && e.geometry && e.geometry.type ? "POLYGON" == e.geometry.type.toUpperCase() || "MULTIPOLYGON" == e.geometry.type.toUpperCase() : null
        }

        function m(e) {
            return e && e.geometry && e.geometry.type ? "LINESTRING" == e.geometry.type.toUpperCase() || "MULTILINESTRING" == e.geometry.type.toUpperCase() : null
        }

        function f(e) {
            return e && e.geometry && e.geometry.type ? "POINT" == e.geometry.type.toUpperCase() || "MULTIPOINT" == e.geometry.type.toUpperCase() : null
        }

        function d(e) {
            return e && e.type ? "FEATURE" == e.type.toUpperCase() : null
        }

        function g(e) {
            return e && e.type ? "FEATURECOLLECTION" == e.type.toUpperCase() : null
        }

        function h(t, r) {
            var a = {};
            switch (t.forEach(function(e) {
                    J(a, e.properties, r)
                }), r) {
                case "average":
                    for (var e in a) a.hasOwnProperty(e) && (a[e] instanceof Array ? a[e] = a[e].map(function(e) {
                        return "number" == typeof e ? e / t.length : e
                    }) : a[e] = "number" == typeof a[e] ? a[e] / t.length : a[e])
            }
            return a
        }

        function y(e) {
            var t = R(e).properties;
            return [t.lon || 0, t.lat || 0]
        }

        function S(r, e, a) {
            return e ? e instanceof Array ? e.reduce(function(e, t) {
                return (e && e + (a || "") || "") + (void 0 === r.properties[t] ? "" : r.properties[t])
            }, "") || void 0 : r.properties[e] : Y(r)
        }

        function b(e, t) {
            return !(!c(t) || !K(e, t)) && turf.inside(turf.point(e), t)
        }

        function v(o, e) {
            var t = e.map(function(t, e) {
                    var r = turf.featureCollection(o.filter(function(e) {
                        return b(y(e), t)
                    }));
                    r.properties = {
                        name: "Points (" + r.features.length + ")"
                    };
                    var a = turf.featureCollection([t, r]);
                    return a.properties = {
                        name: Y(t)
                    }, a
                }).filter(function(e) {
                    return e.features[1].features.length
                }),
                r = turf.featureCollection(t);
            return r.properties = {
                name: "Points in Polygons"
            }, r
        }

        function w(e) {
            return "string" == typeof e ? parseFloat(e.replace(",", ".")) : e instanceof Array ? Number(e[0]) : Number(e)
        }

        function M(e) {
            if (e) {
                var t = e.toUpperCase();
                return !(0 === t.indexOf("GEOLAYERS") || "NAME" == t || "LAT" == t || "LON" == t || "LONG" == t || "LONGITUDE" == t || "LATITUDE" == t)
            }
        }

        function I(e, r) {
            var a = [],
                t = e.filter(function(e) {
                    var t = r && c(e) && !o(e);
                    return t || a.push(e), t
                });
            return 1 === t.length && (a = t.concat(a), t = []), {
                default: a,
                topo: t
            }
        }

        function C(e, t) {
            var r = t.tolerance,
                a = JSON.parse(JSON.stringify(x(e))),
                o = I(a, t.useTopoSimplificationIfPossible);
            return Z(o.topo, r * r * 2).concat(u(o.default, r))
        }

        function O(e) {
            var t = [],
                a = function(r) {
                    r && r.geometry && "GEOMETRYCOLLECTION" == r.geometry.type.toUpperCase() ? r.geometry.geometries.forEach(function(e) {
                        var t = JSON.parse(JSON.stringify(r.properties));
                        delete t.lat, delete t.lon, a({
                            type: "Feature",
                            geometry: e,
                            properties: t
                        })
                    }) : t.push(r)
                };
            return a(e), t
        }

        function F(e) {
            try {
                return e && e.geometry && "LINESTRING" == e.geometry.type.toUpperCase() ? e.geometry.coordinates.length : turf.explode(e).features.length
            } catch (e) {
                return 0
            }
        }

        function P(e) {
            return e && e.geometry && e.geometry.type && "LINESTRING" == e.geometry.type.toUpperCase()
        }

        function T(e) {
            var s = {};
            return e.forEach(function(e, t) {
                var r, a, o = e && e.properties || {};
                for (var n in o)
                    if (o.hasOwnProperty(n)) {
                        if (a = o[r = n], s[r] instanceof Array || (s[r] = []), s[r].length < t)
                            for (var i = s[r].length; i < t; i++) s[r][i] = void 0;
                        s[r][t] = a
                    }
            }), s
        }

        function L(e, t) {
            var r, a, o, n, i;
            t = t || ["lat", "lon"];
            var s = {};
            for (var l in e)
                if (e.hasOwnProperty(l)) {
                    if (o = [], i = !0, (a = e[r = l]).indexOf(void 0) < 0 && t.indexOf(r) < 0)
                        for (var p = 0; p < a.length; p++) {
                            if (n = a[p], !(o.indexOf(n) < 0)) {
                                i = !1;
                                break
                            }
                            o.push(n)
                        } else i = !1;
                    i && (s[r] = a)
                } return s
        }

        function k(e) {
            e[0] = e[0].map(compatiblePropName)
        }

        function E(e, t, r, a) {
            if (e && e.properties) {
                for (var o in e.properties)
                    if (e.properties.hasOwnProperty(o) && (!r || r(o)) && t(e.properties[o])) return !a || {
                        prop: o,
                        val: e.properties[o]
                    };
                return !1
            }
            return !1
        }
        var A = function(e, a) {
                var t = x(e);
                if (0 < t.length) {
                    var o = n(t[0], a);
                    return 1 < t.length && t.forEach(function(e) {
                        var t, r;
                        t = o, r = n(e, a), o = [Math.min(t[0], r[0]), Math.min(t[1], r[1]), Math.max(t[2], r[2]), Math.max(t[3], r[3])]
                    }), e.bbox = o
                }
                return null
            },
            x = function(e) {
                return e instanceof Array && (e = {
                    type: "FeatureCollection",
                    features: e
                }), q(e)
            },
            D = function(e) {
                return e && e instanceof Array && 1 < e.length && e[0] != e[e.length - 1] && N(e[0]) != N(e[e.length - 1])
            },
            N = function(e) {
                var t = 0;
                return "string" == typeof e ? (t = new Date(e.trim()).getTime(), isNaN(t) && (t = new Date(moment(e.trim()).toISOString()).getTime()), isNaN(t) && (t = parseFloat(e.trim())), isNaN(t) && (t = 0)) : "number" == typeof e && (t = e), t || 0
            },
            B = function(e, t) {
                var r;
                if (t = t || [], !e) return t;
                if (r = "string" == typeof e.type && "FEATURE" == e.type.toUpperCase() ? e.geometry : e) {
                    var a, o = void 0;
                    a = "GEOMETRYCOLLECTION" == (o = r.type.toUpperCase()) ? r.geometries : [r];
                    for (var n = 0; n < a.length; n++) {
                        var i = a[n];
                        switch ("string" == typeof i.type && (o = i.type.toUpperCase()), o) {
                            case "GEOMETRYCOLLECTION":
                                getLineFeatureGeoJSONGeometryOrFeatureObj(i, t);
                                break;
                            case "POINT":
                                t.push(i.coordinates);
                                break;
                            case "LINESTRING":
                                t = t.concat(i.coordinates);
                                break;
                            case "POLYGON":
                                for (var s = i.coordinates, l = 0; l < s.length; l++) t = t.concat(s[l]);
                                break;
                            case "MULTIPOINT":
                                t = t.concat(i.coordinates);
                                break;
                            case "MULTILINESTRING":
                                for (var p = i.coordinates.map(function(e) {
                                        return turf.lineString(e)
                                    }), c = turf.featureCollection(p), s = V(angular.copy(c)).geometry.coordinates, l = 0; l < s.length; l++) t = t.concat(s[l]);
                                break;
                            case "MULTIPOLYGON":
                                for (var u = i.coordinates, m = 0; m < u.length; m++)
                                    for (s = u[m], l = 0; l < s.length; l++) t = t.concat(s[l]);
                                break;
                            default:
                                return null
                        }
                    }
                    return t
                }
            },
            j = function(e) {
                var t, r = function(e) {
                    var t = "WGS84";
                    if (e && e.crs) switch (e.crs.type) {
                        case "name":
                            e.crs.properties && e.crs.properties.name && (t = e.crs.properties.name);
                            break;
                        case "link":
                            glLogger.error("linked crs not supported")
                    }
                    return t
                }(e);
                if (r && "WGS84" != r.toUpperCase() && "EPSG:4326" != r.toUpperCase()) {
                    try {
                        t = proj4(proj4.defs(r)).inverse
                    } catch (e) {
                        glLogger.log("normalizeGeoJSONCrs", e)
                    }
                    if (t) return G(e, t)
                }
                return e
            },
            G = function(e, t) {
                return x(e).forEach(function(e) {
                    W(e, t)
                }), e
            },
            W = function(e, t) {
                if (geometryObj = "string" == typeof e.type && "FEATURE" == e.type.toUpperCase() ? e.geometry : e, geometryObj) {
                    var r, a = void 0;
                    r = "GEOMETRYCOLLECTION" == (a = geometryObj.type.toUpperCase()) ? geometryObj.geometries : [geometryObj];
                    for (var o = 0; o < r.length; o++) {
                        var n = r[o];
                        switch ("string" == typeof n.type && (a = n.type.toUpperCase()), a) {
                            case "GEOMETRYCOLLECTION":
                                W(n, t);
                                break;
                            case "POINT":
                                n.coordinates = t(n.coordinates);
                                break;
                            case "LINESTRING":
                                n.coordinates = n.coordinates.map(function(e) {
                                    return t(e)
                                });
                                break;
                            case "POLYGON":
                                for (var i = n.coordinates, s = 0; s < i.length; s++) i[s] = i[s].map(function(e) {
                                    return t(e)
                                });
                                break;
                            case "MULTIPOINT":
                                n.coordinates = n.coordinates.map(function(e) {
                                    return t(e)
                                });
                                break;
                            case "MULTILINESTRING":
                                for (i = n.coordinates, s = 0; s < i.length; s++) i[s] = i[s].map(function(e) {
                                    return t(e)
                                });
                                break;
                            case "MULTIPOLYGON":
                                for (var l = n.coordinates, p = 0; p < l.length; p++)
                                    for (i = l[p], s = 0; s < i.length; s++) i[s] = i[s].map(function(e) {
                                        return t(e)
                                    });
                                break;
                            default:
                                return null
                        }
                    }
                    return e
                }
            },
            z = function(e, t) {
                function r(e, t, r) {
                    var a, o = !1;
                    r && r.length == e.length && (o = !0);
                    var n = e.map(function(e, t) {
                        return a = [LonToPixelX(e[0], gl.globalMapSize), LatToPixelY(e[1], gl.globalMapSize)], o && a.push(r[t]), a
                    });
                    return simplify(n, t).map(function(e) {
                        return o && i.push(e[2]), XYMapsizeToLonLat(e[0], e[1], gl.globalMapSize)
                    })
                }
                var a, i = [];
                if ("string" == typeof e.type && "FEATURE" == e.type.toUpperCase() ? (geometryObj = e.geometry, a = e.properties && e.properties.coordTimes || void 0) : geometryObj = e, geometryObj) {
                    var o, n = void 0;
                    o = "GEOMETRYCOLLECTION" == (n = geometryObj.type.toUpperCase()) ? geometryObj.geometries : [geometryObj];
                    for (var s = 0; s < o.length; s++) {
                        var l = o[s];
                        switch ("string" == typeof l.type && (n = l.type.toUpperCase()), n) {
                            case "GEOMETRYCOLLECTION":
                                if (!z(l, t)) return null;
                                break;
                            case "POINT":
                                break;
                            case "LINESTRING":
                                l.coordinates = r(l.coordinates, t, a);
                                break;
                            case "POLYGON":
                                for (var p = l.coordinates, c = 0; c < p.length; c++) p[c] = r(p[c], t, a), p[c].length < 4 && (p.splice(c, 1), c--);
                                if (0 == p.length) return null;
                                break;
                            case "MULTIPOINT":
                                break;
                            case "MULTILINESTRING":
                                for (p = l.coordinates, c = 0; c < p.length; c++) p[c] = r(p[c], t, a);
                                break;
                            case "MULTIPOLYGON":
                                for (var u = l.coordinates, m = 0; m < u.length; m++) {
                                    for (p = u[m], c = 0; c < p.length; c++) p[c] = r(p[c], t, a), p[c].length < 4 && (p.splice(c, 1), c--);
                                    if (0 === u[m].length && (u.splice(m, 1), m--), 0 == u.length) return null
                                }
                                break;
                            default:
                                return null
                        }
                    }
                    return e.properties && e.properties.coordTimes && i && (e.properties.coordTimes = i, e.properties && e.properties.GEOlayersPropSequenceTimePercentages && oe(e, "coordTimes")), e
                }
            },
            H = function(e, t) {
                var r = {
                        xMin: -180,
                        xMax: 180,
                        yMin: -90,
                        yMax: 90
                    },
                    a = "string" == typeof e.type && "FEATURE" == e.type.toUpperCase() ? e.geometry : e;
                if (a) {
                    var o, n = void 0;
                    o = "GEOMETRYCOLLECTION" == (n = a.type.toUpperCase()) ? a.geometries : [a];
                    for (var i = 0; i < o.length; i++) {
                        var s = o[i];
                        switch ("string" == typeof s.type && (n = s.type.toUpperCase()), n) {
                            case "GEOMETRYCOLLECTION":
                                H(s, t);
                                break;
                            case "POINT":
                                var l = convertPointToPath(s.coordinates);
                                r = t = U(l, t);
                                break;
                            case "LINESTRING":
                                r = t = U(s.coordinates, t);
                                break;
                            case "POLYGON":
                                for (var p = s.coordinates, c = 0; c < p.length; c++) t = U(p[c], t);
                                r = t;
                                break;
                            case "MULTIPOINT":
                                r = t = U(s.coordinates, t);
                                break;
                            case "MULTILINESTRING":
                                for (p = s.coordinates, c = 0; c < p.length; c++) t = U(p[c], t);
                                r = t;
                                break;
                            case "MULTIPOLYGON":
                                for (var u = s.coordinates, m = 0; m < u.length; m++)
                                    for (p = u[m], c = 0; c < p.length; c++) t = U(p[c], t);
                                r = t;
                                break;
                            default:
                                return null
                        }
                    }
                    return r
                }
                return [0, 0, 0, 0]
            },
            U = function(e, t) {
                null == t && (t = {
                    xMin: e[0][0],
                    xMax: e[0][0],
                    yMin: e[0][1],
                    yMax: e[0][1]
                });
                for (var r = 0; r < e.length; r++) e[r][0] < t.xMin && (t.xMin = e[r][0]), e[r][1] < t.yMin && (t.yMin = e[r][1]), e[r][0] > t.xMax && (t.xMax = e[r][0]), e[r][1] > t.yMax && (t.yMax = e[r][1]);
                return t
            },
            R = function(t, e) {
                if (t.properties || (t.properties = {}), e || void 0 === t.properties.lat || void 0 === t.properties.lon)
                    if (t.properties.lat = void 0, t.properties.lon = void 0, g(t)) {
                        (i = A(t, !0)) && (i = normalizeGeoJSONBBox(i), t.properties.lon = i[0] + (i[2] - i[0]) / 2, t.properties.lat = i[1] + (i[3] - i[1]) / 2)
                    } else {
                        if (m(t) || f(t)) try {
                            var r = turf.nearest(turf.center(turf.featureCollection([t])), turf.explode(t));
                            t.properties.lat = r.geometry.coordinates[1], t.properties.lon = r.geometry.coordinates[0]
                        } catch (e) {
                            glLogger.error("cant calc lat lon on linestring", e)
                        }
                        if (c(t)) try {
                            var a, o;
                            "Polygon" === t.geometry.type ? a = t.geometry.coordinates : "MultiPolygon" === t.geometry.type && (a = t.geometry.coordinates.sort(function(e, t) {
                                return turf.area(turf.polygon(t)) - turf.area(turf.polygon(e))
                            })[0]), a && (o = polylabel(a), t.properties.lat = o[1], t.properties.lon = o[0])
                        } catch (e) {
                            glLogger.error("cant calc lat lon with polylabel", e)
                        }
                        if (void 0 === t.properties.lat || void 0 === t.properties.lon) try {
                            var n = turf.centerOfMass(t);
                            t.properties.lat = n.geometry.coordinates[1], t.properties.lon = n.geometry.coordinates[0]
                        } catch (e) {
                            var i = A(t, !0);
                            i = normalizeGeoJSONBBox(i), t.properties.lon = i[0] + (i[2] - i[0]) / 2, t.properties.lat = i[1] + (i[3] - i[1]) / 2
                        }
                    }
                else if ("number" != typeof t.properties.lat || "number" != typeof t.properties.lon) try {
                    var s = Number(t.properties.lat.replace(",", ".")),
                        l = Number(t.properties.lon.replace(",", "."));
                    isNaN(s) || isNaN(l) ? R(t, !0) : (t.properties.lat = s, t.properties.lon = l)
                } catch (e) {
                    R(t, !0)
                }
                return t
            },
            V = function(e) {
                if (!e || 0 === e.features.length) return null;
                var t = angular.copy(e.features[0].properties),
                    r = topojson.topology({
                        collection: e
                    }),
                    a = {
                        type: "GeometryCollection",
                        properties: t,
                        geometries: r.objects.collection.geometries.filter(function(e) {
                            return "LINESTRING" === e.type.toUpperCase() || "MULTILINESTRING" === e.type.toUpperCase()
                        })
                    };
                return {
                    type: "Feature",
                    properties: t,
                    geometry: topojson.mesh(r, a)
                }
            },
            J = function(e, t, r) {
                var a, o;
                for (var n in t) n && t.hasOwnProperty(n) && M(n) && (e.hasOwnProperty(n) ? e[n] = handleValOrAry(function(e, t) {
                    if (a = w(e), o = w(t), isNaN(a) || isNaN(o)) return e != t && "string" == typeof e && "string" == typeof t && t.length ? e + ", " + t : e;
                    switch (r) {
                        case "min":
                            return Math.min(a, o);
                        case "max":
                            return Math.max(a, o);
                        default:
                            return a + o
                    }
                }, e[n], t[n]) : e[n] = t[n]);
                return e
            },
            q = function(e, t, a, o, n, r, i) {
                a = a || function(e) {
                    return !0
                }, o = o || function(e) {
                    return !0
                }, n = n || !1;
                var s = function(e, t) {
                        for (var r in e) e[r].properties || (e[r].properties = {}), i && (e[r].GEOlayersDepthIndex = t), e[r].type && "FEATURE" == e[r].type.toUpperCase() && e[r].geometry && o(e[r]) && l.push(e[r]), e[r].type && "FEATURECOLLECTION" == e[r].type.toUpperCase() && (n && l.push(e[r]), a(e[r]) && s(e[r].features, t + 1))
                    },
                    l = [];
                return e.type && "FEATURE" == e.type.toUpperCase() && e.geometry ? o(e) ? [e] : [] : "FEATURECOLLECTION" == e.type.toUpperCase() ? (n && !r && l.push(e), a(e) && s(e.features, _(e) + 1), l) : void 0
            },
            Y = function(e, t) {
                if (e.properties) {
                    if (e.properties.GEOlayersRenamed) return e.properties.GEOlayersRenamed;
                    if (e.properties.GEOlayersNamingProp && e.properties[e.properties.GEOlayersNamingProp]) return e.properties[e.properties.GEOlayersNamingProp];
                    if (e.properties.GEOlayersDisplayName) return e.properties.GEOlayersDisplayName;
                    var r = [];
                    (t = t || (baseControllerScope().isMapcompWrapperSelected() && baseControllerScope().selectedMapcompWrapper.data.language || preferences.defaultLanguage)) && (t.IETFBCP47_prefer && r.push("name:" + t.IETFBCP47_prefer), r.push("name:" + t.IETFBCP47), t.ISO639_prefer && r.push("name:" + t.ISO639_prefer), r.push("name:" + t.ISO639), t.ISO639_prefer && (r = r.concat(["name_" + t.ISO639_prefer, "NAME_" + t.ISO639_prefer.toUpperCase()])), r = r.concat(["name_" + t.ISO639, "NAME_" + t.ISO639.toUpperCase()])), r = r.concat(["int_name", "name_latin", "name", "id", "class"]);
                    for (var a, o = !1, n = 0; n < r.length; n++)
                        if (a = r[n].replace(/^\s+|\s+$/g, ""), e.properties && e.properties[a]) return e.properties[a];
                    for (n = 0; n < r.length; n++) {
                        for (var i in a = r[n].replace(/^\s+|\s+$/g, ""), e.properties)
                            if (-1 < i.toUpperCase().indexOf(a.toUpperCase()) && null != e.properties[i] && "string" == typeof e.properties[i] && 0 < e.properties[i].length) {
                                o = !0;
                                break
                            } if (1 == o) return e.properties[i].toString()
                    }
                }
                return g(e) ? "Features" : "Feature"
            },
            _ = function(e) {
                return e && e.GEOlayersDepthIndex || 0
            },
            K = function(e, t) {
                return e[0] = normalizeLon(e[0]), aInsideRectB(convertBBox.geoJSONtoTLBRObj([e[0], e[1], e[0], e[1]]), convertBBox.geoJSONtoTLBRObj(geojsonHelpers.getBbox(t)))
            },
            Z = function(e, t) {
                G(e, function(e) {
                    return [LonToPixelX(e[0], gl.globalMapSize), LatToPixelY(e[1], gl.globalMapSize)]
                });
                var r = topojson.topology({
                        collection: turf.featureCollection(e)
                    }, 1e6),
                    a = topojson.presimplify(r),
                    o = topojson.simplify(a, t),
                    n = topojson.filter(o, topojson.filterWeight(o, t)),
                    i = topojson.feature(n, n.objects.collection);
                return g(i) || d(i) && i.geometry ? (G(i, function(e) {
                    return XYMapsizeToLonLat(e[0], e[1], gl.globalMapSize)
                }), x(i) || []) : []
            },
            $ = function(e, s, t) {
                G(e, function(e) {
                    return [LonToPixelX(e[0], gl.globalMapSize), LatToPixelY(e[1], gl.globalMapSize)]
                });
                var r = hardwork.run("topojson.topology", {
                    collection: turf.featureCollection(e)
                }, 1e6, t);
                return {
                    promise: new Promise(function(i, e) {
                        r.promise.then(function(e) {
                            var t, r = topojson.presimplify(e),
                                a = topojson.simplify(r, s),
                                o = topojson.filter(a, topojson.filterWeight(a, s)),
                                n = topojson.feature(o, o.objects.collection);
                            g(n) || d(n) && n.geometry ? (G(n, function(e) {
                                return XYMapsizeToLonLat(e[0], e[1], gl.globalMapSize)
                            }), t = x(n) || [], i(t)) : i([])
                        }).catch(e)
                    }),
                    cancel: r.cancel
                }
            },
            X = function(e, t, r) {
                return r.tolerance = gl.globalMapSize / Math.pow(2, t) / gl.globalInterpolationTileSize / (r.quality || 1), C(e, r)
            },
            Q = function(e) {
                null != e.isSelected && delete e.isSelected, null != e.isExpanded && delete e.isExpanded, null != e.GEOlayersDepthIndex && delete e.GEOlayersDepthIndex, null != e.GEOlayersDrawingOtionsId && delete e.GEOlayersDrawingOtionsId, e.properties && null != e.properties.GEOlayersFavorit && delete e.properties.GEOlayersFavorit, null != e.GEOlayersBrowserIcon && delete e.GEOlayersBrowserIcon, e.properties && null != e.properties.GEOlayersSrcFile && delete e.properties.GEOlayersSrcFile, e.properties && null != e.properties.GEOlayersUseCoordTimes && delete e.properties.GEOlayersUseCoordTimes, e.properties && null != e.properties.GEOlayersTimingProp && delete e.properties.GEOlayersTimingProp, e.properties && null != e.properties.GEOlayersFeatureTimePercentage && delete e.properties.GEOlayersFeatureTimePercentage, e.properties && null != e.properties.GEOlayersSortFeatures && delete e.properties.GEOlayersSortFeatures
            },
            ee = function(e, t, r) {
                for (var a, o, n, i, s, l, p, c = [], u = []; 0 < e.length;) n = R(e[0]), a = [parseFloat(n.properties.lon), parseFloat(n.properties.lat)], e.forEach(function(e) {
                    i = R(e), n != i && (o = [parseFloat(i.properties.lon), parseFloat(i.properties.lat)], s = {
                        GEOlayersDisplayName: geojsonHelpers.getFeatureName(n) + " - " + geojsonHelpers.getFeatureName(i)
                    }, t ? c.push(turf.lineString(re(a, o, r), JSON.parse(JSON.stringify(extendObj(s, {
                        type: "great circle route"
                    }))))) : c.push(turf.lineString([a, o], s)))
                }), u.push(turf.point(a, e[0].properties)), e.splice(0, 1);
                (p = turf.featureCollection(u)).properties = {
                    name: "Points"
                }, 1 < c.length ? (l = turf.featureCollection(c)).properties = {
                    name: "Lines"
                } : l = c[0];
                var m = turf.featureCollection([p, l]);
                return m.properties = {
                    name: "Feature Mesh"
                }, m.GEOlayersBrowserIcon = "featureMesh", m
            },
            te = function(e, t, r, a) {
                var o, n, i, s, l, p = [],
                    c = [],
                    u = R(e),
                    m = [parseFloat(u.properties.lon), parseFloat(u.properties.lat)];
                t.forEach(function(e) {
                    n = R(e), o = [parseFloat(n.properties.lon), parseFloat(n.properties.lat)], i = n.properties, r ? p.push(turf.lineString(re(m, o, a), JSON.parse(JSON.stringify(extendObj(i, {
                        type: "great circle route"
                    }))))) : p.push(turf.lineString([m, o], i)), c.push(turf.point(o, i))
                }), (l = turf.featureCollection(c)).properties = {
                    name: "Points"
                }, 1 < p.length ? (s = turf.featureCollection(p)).properties = {
                    name: "Lines"
                } : s = p[0];
                var f = turf.featureCollection([l, s]);
                return f.properties = {
                    name: "Feature Mesh"
                }, f.GEOlayersBrowserIcon = "featureMesh", f
            },
            re = function(e, t, r) {
                for (var a, o = turf.distance(turf.point(e), turf.point(t), "degrees"), n = o / (3 * r), i = turf.point(e), s = [e], l = 1; l <= n; l++) a = turf.bearing(i, turf.point(t)), i = turf.destination(i, o / n, a, "degrees"), s.push(i.geometry.coordinates);
                return o = turf.distance(i, turf.point(t), "degrees"), a = turf.bearing(i, turf.point(t)), i = turf.destination(i, o, a, "degrees"), s.push(i.geometry.coordinates), s
            },
            ae = function(e, t) {
                return t = t || e.toString(), turf.point([e[1], e[0]], {
                    lat: e[0],
                    lon: e[1],
                    osm_type: "node",
                    GEOlayersDisplayName: t
                })
            },
            oe = function(e, a) {
                a = a || "GEOlayersPropSequenceTimes";
                try {
                    x(e).forEach(function(e) {
                        var t, r;
                        e.properties && D(e.properties[a]) && !e.properties.GEOlayersPropSequenceTimePercentages && (t = N(e.properties[a][0]), (r = N(e.properties[a][e.properties[a].length - 1]) - t) && (e.properties.GEOlayersPropSequenceTimePercentages = e.properties[a].map(function(e) {
                            return (N(e) - t) / r * 100
                        })))
                    })
                } catch (e) {
                    glLogger.log("addPropSequenceTimePercentagesProp", e)
                }
                return e
            };

        function ne(e) {
            return e.properties = e.properties || {}, e.properties
        }

        function ie(e, t) {
            var r, a, o = ne(e),
                n = [];
            for (var i in o) o.hasOwnProperty(i) && (a = i, (r = o) && r[a] instanceof Array && (t && !t(i, o[i], e) || n.push(i)));
            return n
        }

        function se(e) {
            try {
                x(e).forEach(function(e) {
                    var t = le(e);
                    t.coordinate_elevation && (e.properties.coordinate_elevation = t.coordinate_elevation, oe(e, "coordTimes"))
                })
            } catch (e) {
                glLogger.log("addCoordinateElevationProp", e)
            }
            return e
        }

        function le(t, r, a) {
            var o, n;
            return r = r || {}, a = a || "", ne(t), t.properties.GEOlayersPropSequenceTimePercentages && (r[a + "sequence_time"] = t.properties.GEOlayersPropSequenceTimePercentages), t.geometry && "LineString" === t.geometry.type && (r[a + "coordinate_lon"] = t.geometry.coordinates.map(function(e) {
                return e[0]
            }), r[a + "coordinate_lat"] = t.geometry.coordinates.map(function(e) {
                return e[1]
            }), void 0 !== t.geometry.coordinates[0][2] && (r[a + "coordinate_elevation"] = t.geometry.coordinates.map(function(e) {
                return e[2] || 0
            })), n = 0, r[a + "coordinate_distance2d_km"] = t.geometry.coordinates.map(function(e, t) {
                if (0 === t) return o = e, 0;
                var r = n + distance(o[1], o[0], e[1], e[0], "K");
                return o = e, n = r
            }), o = null, n = 0, r[a + "coordinate_distance2d_mercator"] = t.geometry.coordinates.map(function(e, t) {
                if (0 === t) return o = e, 0;
                var r = n + distanceMercator(o[1], o[0], e[1], e[0]);
                return o = e, n = r
            }), t.properties.GEOlayersPropSequenceTimePercentages && t.properties.GEOlayersPropSequenceTimePercentages.length === t.geometry.coordinates.length && (r[a + "coordinate_time"] = t.properties.GEOlayersPropSequenceTimePercentages)), ie(t, function(e, t, r) {
                return 0 !== e.indexOf("GEOlayers") && "coordTimes" !== e && isChanging(t)
            }).forEach(function(e) {
                r[a + e] = t.properties[e]
            }), r
        }
        return {
            getBbox: A,
            getBboxFeature: function(e, t) {
                var r = A(e, t);
                if (r) {
                    var a = turf.bboxPolygon(r);
                    return a.bbox = r, a.properties = {
                        GEOlayersBboxFeature: !0
                    }, a
                }
                return null
            },
            getLabelCoordinates: y,
            getLineCoordinates: B,
            getFeatureDepthIndex: _,
            getFeaturesAryFromGeoJsonObj: q,
            getFeatureName: Y,
            isFeaturecollection: g,
            isFeature: d,
            isFeatureGeometrycollection: function(e) {
                return e && e.geometry && e.geometry.type ? "GEOMETRYCOLLECTION" == e.geometry.type.toUpperCase() : null
            },
            isFeatureView: function(e, t) {
                return !!(e && e.properties && e.properties.GEOlayersView) || null
            },
            isFeaturePoint: f,
            isFeatureSinglePoint: function(e) {
                return e && e.geometry && e.geometry.type ? "POINT" == e.geometry.type.toUpperCase() : null
            },
            isFeatureLinestring: m,
            isFeatureSingleLinestring: function(e) {
                return e && e.geometry && e.geometry.type ? "LINESTRING" == e.geometry.type.toUpperCase() : null
            },
            isFeaturePolygon: c,
            isFeatureSinglePolygon: function(e) {
                return e && e.geometry && e.geometry.type ? "POLYGON" == e.geometry.type.toUpperCase() : null
            },
            isFeatureInMapBounds: function(e, t) {
                return intersectRect(convertBBox.mapboxToTLBRObj(t), convertBBox.geoJSONtoTLBRObj(geojsonHelpers.getBbox(e)))
            },
            exportGeoJSON: function(e, t) {
                fs.outputFile(t, angular.toJson(e))
            },
            normalizeAndGetFeatures: x,
            simplify: C,
            simplifyForMapcomp: function(e, t, r) {
                return t && t.view ? X(e, t.view.zoom, r) : x(e)
            },
            simplifyForZoom: X,
            simplifyForZoomAsync: function(e, t, r, a) {
                return r.tolerance = gl.globalMapSize / Math.pow(2, t) / gl.globalInterpolationTileSize / (r.quality || 1), o = e, i = a, s = (n = r).tolerance, l = JSON.parse(JSON.stringify(x(o))), p = I(l, n.useTopoSimplificationIfPossible), c = $(p.topo, s * s * 2, i), {
                    promise: new Promise(function(t, e) {
                        Promise.all([c.promise, new Promise(function(e, t) {
                            e(u(p.default, s))
                        })]).then(function(e) {
                            t(e[0].concat(e[1]))
                        }).catch(e)
                    }),
                    cancel: c.cancel
                };
                var o, n, i, s, l, p, c
            },
            clearGEOlayersProps: function(e) {
                q(e, !1, void 0, void 0, !0).forEach(Q)
            },
            clearGEOlayersPropsInFeature: Q,
            getMeshFeatureCollectionFromFeatures: function(e, t) {
                return ee(e, t, 1)
            },
            getOneToAllMeshFeatureCollectionFromFeatures: function(e, t, r) {
                return te(e, t, r, 1)
            },
            createConnectionLineString: function(e, t) {
                var o, n, i, r;
                return t ? (o = "mi" === preferences.defaultLanguage.units ? "miles" : "kilometers", baseControllerScope().isMapcompWrapperSelected() && "mi" === baseControllerScope().selectedMapcompWrapper.data.language.units && (o = "miles"), n = 0, (r = turf.lineString(e.reduce(function(e, t) {
                    var r, a = y(t);
                    return i && (a[0] = getNearestDegree(a[0], i[0]), r = re(i, a, 1), e.length && r.shift(), n += turf.distance(turf.point(i), turf.point(a), o), e = e.concat(r)), i = a, e
                }, []))).properties = {
                    name: "Plane Route: " + e.splice(0, 15).map(function(e) {
                        return Y(e)
                    }).join("-"),
                    distanceText: n.toFixed(3) + " " + o,
                    distance: n
                }) : (r = turf.lineString(e.map(function(e) {
                    var t = y(e);
                    return i && (t[0] = getNearestDegree(t[0], i[0])), i = t
                }))).properties = {
                    name: e.splice(0, 15).map(function(e) {
                        return Y(e)
                    }).join("-")
                }, R(r), r
            },
            importNormalization: function(e, t) {
                return se(oe((o = geojson_normalize(e), x(o).forEach(function(e) {
                    e && e.geometry && (!e.geometry.coordinates || e.geometry.coordinates.length < 1) && (e.geometry = null)
                }), j(r = o), r.GEOlayersBrowserIcon = "file", r.properties || (r.properties = {}), r.properties.GEOlayersDisplayName || (r.properties.GEOlayersDisplayName = r.properties.name = a), A(r, !0), r)));
                var r, a, o
            },
            explodeMultiFeature: function(r) {
                switch (r.geometry.type.toUpperCase()) {
                    case "MULTIPOLYGON":
                        var a = [];
                        return r.geometry.coordinates.forEach(function(e) {
                            var t = JSON.parse(JSON.stringify(r.properties));
                            delete t.lat, delete t.lon, a.push(turf.polygon(e, t))
                        }), 1 == a.length ? a[1] : turf.featureCollection(a);
                    case "MULTILINESTRING":
                        a = [];
                        return r.geometry.coordinates.forEach(function(e) {
                            var t = JSON.parse(JSON.stringify(r.properties));
                            delete t.lat, delete t.lon, a.push(turf.lineString(e, t))
                        }), 1 == a.length ? a[1] : turf.featureCollection(a);
                    case "MULTIPOINT":
                        a = [];
                        return r.geometry.coordinates.forEach(function(e) {
                            var t = JSON.parse(JSON.stringify(r.properties));
                            delete t.lat, delete t.lon, a.push(turf.point(e, t))
                        }), 1 == a.length ? a[1] : turf.featureCollection(a);
                    case "GEOMETRYCOLLECTION":
                        return 1 == (a = O(r)).length ? a[1] : turf.featureCollection(a);
                    default:
                        return r
                }
            },
            isFeatureExplodable: function(e) {
                return e && e.geometry && (-1 < e.geometry.type.toUpperCase().indexOf("MULTI") || "GEOMETRYCOLLECTION" == e.geometry.type.toUpperCase())
            },
            getFeaturesFromGeometryCollectionFeature: O,
            subtractGeoJSONFeatures: function(e, t) {
                return turf.difference(e, t)
            },
            subtractFeatureAsync: function(e, t) {
                return hardwork.run("turf.difference", e, t)
            },
            renameFeature: function(e, t) {
                e.properties ? (delete e.properties.GEOlayersRenamed, delete e.properties.GEOlayersNamingProp, e.properties.GEOlayersRenamed = t) : e.properties = {
                    GEOlayersRenamed: t
                }
            },
            injectLatLonToFeature: R,
            getVerticiesNr: F,
            trimLinestring: function(e, t, r) {
                if (P(e)) {
                    var a = F(e),
                        o = Math.min(Math.min(t[0], t[1]), a),
                        n = Math.min(Math.max(t[0], t[1]), a);
                    return o < n && (r || (e = JSON.parse(JSON.stringify(e))), e.geometry.coordinates = e.geometry.coordinates.splice(o, n - o), e.properties && e.properties.coordTimes && e.properties.coordTimes.length == a && (e.properties.coordTimes = e.properties.coordTimes.splice(o, n - o)), A(e, !0), R(e, !0)), e
                }
                return e
            },
            isFeatureTrimable: P,
            buildViewFeature: function(e, t) {
                var r = convertBBox.mapcompToGeoJSON(e, !0),
                    a = turf.bboxPolygon(r);
                return a.bbox = r, a.properties = {
                    name: t || e.comp.name + " View",
                    GEOlayersView: e.view,
                    GEOlayersMapcompSize: [e.comp.width, e.comp.height]
                }, R(a, !0), a
            },
            getFeatureFromLatLon: ae = function(e, t) {
                return t = t || e.toString(), turf.point([e[1], e[0]], {
                    lat: e[0],
                    lon: e[1],
                    osm_type: "node",
                    name: t || "Coordinates",
                    GEOlayersDisplayName: t || "Coordinates"
                })
            },
            parseFeature: function(e) {
                var t = parseCoordinateStr(e);
                return t && ae(t)
            },
            reproject: G,
            trimPropertyNames: function(e) {
                q(e).forEach(r)
            },
            findTimingProperty: function(e) {
                q(e).forEach(t)
            },
            isFeatureCoordinatesTimed: o,
            useTimedCoordinates: function(e, t) {
                return e && e.properties && (e.properties.GEOlayersUseCoordTimes || null == e.properties.GEOlayersUseCoordTimes) && o(e, t)
            },
            trimPropertyNamesAndFindTimingProperty: function(e) {
                q(e).forEach(function(e) {
                    r(e), t(e)
                })
            },
            getTimeFromCoordTime: N,
            getPointGeometry: function(e, t) {
                return {
                    type: "Point",
                    coordinates: [parseFloat(t), parseFloat(e)]
                }
            },
            isPointInFeatureBbox: K,
            sortByPropIntoFeatureCollections: function(e, r, t) {
                var a = {};
                e.features.forEach(function(e) {
                    var t = replaceAll(r(e) || "Feature_Collection", " ", "_");
                    a[String(t)] ? a[String(t)].push(e) : a[String(t)] = [e]
                });
                var o, n, i = [];
                for (var s in a) {
                    a.hasOwnProperty(s) && ((o = turf.featureCollection(a[s])).properties = {
                        name: replaceAll(s, "_", " ")
                    }, i.push(o))
                }
                switch (t) {
                    case "alphabetical":
                        i.sort(function(e, t) {
                            return e.properties.name.localeCompare(t.properties.name)
                        })
                }
                return 1 == i.length ? e = i[0] : (n = e.properties, e = turf.featureCollection(i), n && (e.properties = n)), e
            },
            isFeatureInBbox: function(e, t) {
                return intersectRect(convertBBox.geoJSONtoTLBRObj(t), convertBBox.geoJSONtoTLBRObj(geojsonHelpers.getBbox(e)))
            },
            isBboxInsideBbox: function(e, t) {
                return aInsideOrEqualRectB(convertBBox.geoJSONtoTLBRObj(e), convertBBox.geoJSONtoTLBRObj(t))
            },
            meshFromFeatures: function(e) {
                var t = g(e) ? e : turf.featureCollection(e),
                    r = topojson.topology({
                        collection: JSON.parse(JSON.stringify(t))
                    }, 1e4);
                return {
                    type: "Feature",
                    properties: {},
                    geometry: topojson.mesh(r)
                }
            },
            meshFromFeaturesAsync: function(e, t, r) {
                isFunction(t) || (r = t, t = void 0), r = r || {};
                var a = g(e) ? e : turf.featureCollection(e),
                    o = r.mergeProperties && h(e, r.incrementationMethodName) || {},
                    n = hardwork.run("topojson.topology", {
                        collection: a
                    }, 1e6, t);
                return {
                    promise: new Promise(function(r, e) {
                        n.promise.then(function(e) {
                            var t = {
                                type: "Feature",
                                properties: {},
                                geometry: topojson.mesh(e)
                            };
                            R(t, !0), t.properties = o, r(t)
                        }).catch(e)
                    }),
                    cancel: n.cancel
                }
            },
            injectPointPropertiesToPolygons: function(e, t, i) {
                var r = v(e, t).features.map(function(e) {
                    var t = e.features[0],
                        r = e.features[1].features,
                        a = r.length,
                        o = h(r, i);
                    o.pointFeatureCount = a;
                    var n = Y(t);
                    return extendObj(t.properties, o), t.properties.name = n, t
                });
                return turf.featureCollection(r)
            },
            getPointsInPolygons: v,
            isGeoJson: function(e) {
                return d(e) || g(e)
            },
            convertToPoint: function(e) {
                var t = y(e),
                    r = turf.point(t);
                return r.properties = e.properties || {}, e.bbox && (r.bbox = e.bbox), r
            },
            isPointInPolygon: b,
            isLinestringInBbox: function(e, t) {
                try {
                    var r = !!turf.lineIntersect(e, turf.bboxPolygon(t)).features.length
                } catch (e) {
                    glLogger.log("turf.lineIntersect", e);
                    r = !1
                }
                return r
            },
            getCoordTimesDurationStr: function(e) {
                var t = function(e) {
                    if (D(e.properties.coordTimes)) {
                        var t = e.properties.coordTimes;
                        return N(t[t.length - 1]) - N(t[0])
                    }
                }(e);
                if (t) {
                    var r = new Date(t);
                    return 864e5 <= t ? r.toISOString().replace("T", " ").replace("Z", "") : r.toISOString().substr(11, 8)
                }
                return "Duration can't be calculated"
            },
            getCommonPropertiesOfFeatures: T,
            getSuitableMatchPropNames: function(e, n) {
                k(n);
                var t = q(e),
                    i = T(t),
                    s = [];
                return n[0].forEach(function(e, t) {
                    var r, a, o;
                    void 0 !== i[e] && (a = t, o = [], (r = n).forEach(function(e, t) {
                        0 < t && o.indexOf(e[a]) < 0 && o.push(e[a])
                    }), o.length + 1 === r.length) && s.push(e)
                }), s
            },
            mergeCsvData: function(e, o, n) {
                k(o);
                var t = q(e),
                    i = {
                        found: [],
                        notFound: []
                    },
                    s = n ? o[0].indexOf(n) : -1;
                return -1 < s ? t.forEach(function(r) {
                    r.properties = r.properties || {};
                    for (var e = r.properties[n] || void 0, t = !1, a = 1; a < o.length; a++)
                        if (o[a][s] == e) {
                            o[a].forEach(function(e, t) {
                                r.properties[String(o[0][t])] = e
                            }), t = !0;
                            break
                        } t ? i.found.push(r) : i.notFound.push(r)
                }) : t.forEach(function(r, e) {
                    r.properties = r.properties || {};
                    var t = o[e + 1];
                    t ? (t.forEach(function(e, t) {
                        r.properties[String(o[0][t])] = e
                    }), i.found.push(r)) : i.notFound.push(r)
                }), i
            },
            getUniqueCommonPropertyNames: function(e) {
                var t = q(e),
                    r = T(t),
                    a = L(r),
                    o = [];
                for (var n in a) a.hasOwnProperty(n) && o.push(n);
                return o
            },
            getPropertyCsvRows: function(e) {
                var t = q(e),
                    r = T(t);
                r.GEOlayersMatchProperty = t.map(function(e, t) {
                    return e.properties = e.properties || {}, e.properties.GEOlayersMatchProperty = t + " " + Y(e), e.properties.GEOlayersMatchProperty
                });
                L(r);
                for (var a, o, n, i = [], s = 1, l = -1; i.length <= s;) {
                    for (var p in a = [], r) r.hasOwnProperty(p) && (n = r[o = p], 0 === i.length ? (s = Math.max(n.length, s), a.push(o)) : a.push(n[l]));
                    l++, i.push(a)
                }
                return i
            },
            canFeaturePropsBeSequenced: function(e) {
                for (var t = e.map(function(e) {
                        return q(e)
                    }), r = t[0].length, a = 1; a < t.length; a++)
                    if (t[a].length != r) return !1;
                return !0
            },
            sequenceFeatureProps: function(e, a) {
                var o;
                return e.map(function(e) {
                    return a ? ((t = q(e, a)).sort(function(e, t) {
                        return String(e.properties[r]).localeCompare(String(t.properties[r]))
                    }), t) : q(e);
                    var t, r
                }).forEach(function(e) {
                    o ? e.forEach(function(e, t) {
                        var r = o.features[t];
                        for (p in e.properties) e.properties.hasOwnProperty(p) && M(p) && (r.properties[p + "_sequence"] instanceof Array ? r.properties[p + "_sequence"].push(e.properties[p]) : r.properties[p + "_sequence"] = [r.properties[p], e.properties[p]])
                    }) : o = turf.featureCollection(e)
                }), o
            },
            propFilter: E,
            mergeFeaturesAsync: function(e, t, r) {
                isFunction(t) || (r = t, t = void 0), r = r || {};
                var a = hardwork.run("mergeGeometry", e, t),
                    o = h(e, r.incrementationMethodName);
                return {
                    promise: new Promise(function(t, e) {
                        a.promise.then(function(e) {
                            R(e, !0), e.properties = o, t(e)
                        }).catch(e)
                    }),
                    cancel: a.cancel
                }
            },
            mergeFeaturesByPropAsync: function(r, e, t, a) {
                isFunction(t) || (a = t, t = void 0), a = a || {};
                var o, n, i, s = (o = e, n = {}, i = [], r.forEach(function(e) {
                        null != S(e, o) ? n[S(e, o)] ? n[S(e, o)].push(e) : n[S(e, o)] = [e] : i.push(e)
                    }), {
                        collection: n,
                        others: i
                    }),
                    l = s.collection,
                    r = s.others,
                    p = [];
                for (var c in l) 1 < l[c].length ? p.push(["mergeGeometry", l[c]]) : r.push(l[c][0]);
                if (p.length) {
                    var u = hardwork.runAny(p, t);
                    return {
                        promise: new Promise(function(t, e) {
                            u.promise.then(function(e) {
                                r = r.concat(e.map(function(e, t) {
                                    return e instanceof Error || (e.properties = h(p[t][1], a.incrementationMethodName)), e
                                }).filter(function(e) {
                                    return !(e instanceof Error)
                                })), t(r)
                            }).catch(e)
                        }),
                        cancel: u.cancel
                    }
                }
                return {
                    promise: Promise.resolve(r),
                    cancel: function() {}
                }
            },
            applyNamingProp: function(e, t) {
                e.properties ? (e.properties.GEOlayersRenamed && delete e.properties.GEOlayersRenamed, e.properties.GEOlayersNamingProp = t) : e.properties = {
                    GEOlayersNamingProp: t
                }, geojsonHelpers.normalizeAndGetFeatures(e).forEach(function(e) {
                    e.properties ? (e.properties.GEOlayersRenamed && delete e.properties.GEOlayersRenamed, e.properties.GEOlayersNamingProp = t) : e.properties = {
                        GEOlayersNamingProp: t
                    }
                })
            },
            applyTimingProp: function(e, t) {
                e.properties ? e.properties.GEOlayersTimingProp = t : e.properties = {
                    GEOlayersTimingProp: t
                };
                var r = geojsonHelpers.normalizeAndGetFeatures(e);
                r.forEach(function(e) {
                    e.properties ? e.properties.GEOlayersTimingProp = t : e.properties = {
                        GEOlayersTimingProp: t
                    }
                }), a(r, !0)
            },
            filterByName: function(e, t, r) {
                var a = t.toUpperCase();
                return E(e, function(e) {
                    return "string" == typeof e && -1 < e.toUpperCase().indexOf(a) && e.length > a.length - 3 && e.length < a.length + 3
                }, function(e) {
                    return -1 < e.toUpperCase().indexOf("NAME")
                }, r)
            },
            sortByName: function(e) {
                return ! function(e) {
                    if ("string" != typeof e) return "number" == typeof e;
                    var t = w(e);
                    return e === String(t) || e === String(t).replace(".", ",")
                }(Y(e[0])) ? e.sort(function(e, t) {
                    return Y(e).localeCompare(Y(t))
                }) : e.sort(function(e, t) {
                    return w(Y(e)) - w(Y(t))
                }), e
            },
            getTimesFromFeatures: function(t) {
                var r;
                return t.map(function(e) {
                    return r = r || i(t[0]), s(e, r)
                })
            },
            isFeatureTimed: function(e) {
                return !!i(e)
            },
            getTimePercentagesFromFeatures: e,
            addFeatureTimeOffsetProps: a,
            getTimingProp: l,
            addPropSequenceTimePercentagesProp: oe,
            getAryPropNames: ie,
            ensureFeatureProperties: ne,
            getDiagramDataFromFeature: le,
            featuresToLine: function(e) {
                for (var t, r = {
                        type: "Feature",
                        properties: {},
                        geometry: {
                            type: "LineString",
                            coordinates: []
                        }
                    }, a = [0, 0], o = 0; o < e.length; o++)(t = y(e[o]))[0] = getNearestLon(t[0], a[0]), a = t, r.geometry.coordinates.push(t);
                return r.properties = e.reduce(function(e, t) {
                    for (var r in t.properties) e[r] || (e[r] = []), e[r].push(t.properties[r]);
                    return e
                }, {}), R(r, !0), r
            },
            getDiagramDataFromFeatures: function(r) {
                var a = [],
                    o = {};
                return r.forEach(function(e) {
                    var t = compatiblePropName(getUniqueName(a, Y(e)));
                    a.push(t), le(e, o, 1 < r.length ? t + "_" : "")
                }), o
            },
            lineStringDistance: function(e) {
                var o;
                return e.reduce(function(e, t) {
                    var r = t,
                        a = e;
                    return o && (r[0] = getNearestDegree(r[0], o[0]), a += turf.distance(turf.point(o), turf.point(r), "kilometers")), o = t, a
                }, 0)
            },
            getPropIdentifierFromFeature: S,
            parsePropertyStrings: function(e) {
                q(e).forEach(function(e) {
                    if (e.properties instanceof Object)
                        for (var t in e.properties) e.properties.hasOwnProperty(t) && (e.properties[t] = typeCsvColStr(e.properties[t]))
                })
            },
            addCoordinateElevationProp: se
        }
    }(),
    csInterface = new CSInterface,
    hostInterfaceAE = function() {
        function a(e) {
            var t;
            y() != (e && e.projectPath || null) && (t = n, n = e, baseControllerScope().aeprojectChanged(n, t)), n = e
        }

        function i() {
            var e = [];
            for (var t in h) h.hasOwnProperty(t) && e.push(t);
            return e
        }

        function s(e) {
            return !e.styleInterface && e.styleInterfaceId ? e.styleInterface = h[e.styleInterfaceId] : e.styleInterfaceId && e.styleInterface && (h[e.styleInterfaceId] = e.styleInterface), e.styleInterface || glLogger.log("no loaded styleinterface found"), e
        }

        function B(o, e) {
            return new Promise(function(r, a) {
                csInterface.evalScript("mb_GEOlayers3.hostInterface.run(" + JSON.stringify(o) + "," + angular.toJson(e) + ");", function(e) {
                    try {
                        var t = JSON.parse(e)
                    } catch (e) {}
                    t && 0 === t.status ? r(t.value) : a(new Error(t && t.description || "Error in host method '" + o + "'"))
                })
            })
        }

        function l(r) {
            return new Promise(function(t, e) {
                B("getMapcompWrapper", {
                    mapcompId: r.comp.id,
                    loadedMapcompStyleInterfaceIds: i()
                }).then(function(e) {
                    t(s(e))
                }).catch(e)
            })
        }

        function p(e, t, r) {
            var a = {
                withContainingComp: !1,
                newName: t,
                removeEffects: r && r.removeEffects || !1,
                removeShapeLayers: r && r.removeShapeLayers || !1,
                linkMapcomp: r && r.linkMapcomp || !1
            };
            return B("duplicateMapcomp", {
                mapcompId: e.comp.id,
                additionalOptions: a
            }).then(function(e) {
                return Promise.resolve(s(e))
            })
        }

        function u(r, a, o, n) {
            return new Promise(function(t, e) {
                B("updateMapPivot", {
                    mapcompId: r.comp.id,
                    status: r.status,
                    data: r.data,
                    newMapcompName: o,
                    styleInterface: a,
                    loadedMapcompStyleInterfaceIds: i(),
                    additionalOptions: n
                }).then(function(e) {
                    t(s(e))
                }).catch(e)
            })
        }

        function c(n, e) {
            var t;
            return t = void 0 === e ? mapboxGlTileRenderer.getStyleInterfaceImageColorsAndLuma : function() {
                return Promise.resolve({
                    luma: e
                })
            }, new Promise(function(a, o) {
                Promise.all([new Promise(function(t, e) {
                    mapStyler.getProviderAttributionLogo(n.styleInterface).then(t).catch(function(e) {
                        t(void 0)
                    })
                }), t(n.styleInterface, n)]).then(function(e) {
                    var t = e[0],
                        r = e[1].luma;
                    B("refreshProviderattributionLayers", {
                        mapcompId: n.comp.id,
                        logoFilePath: t,
                        luma: r,
                        alignment: n.data.providerAttributionAlignment,
                        safeX: n.data.providerAttributionSafeX,
                        safeY: n.data.providerAttributionSafeY,
                        size: n.data.providerAttributionFontSize,
                        logoMaxHeight: n.data.providerAttributionMaxLogoHeight
                    }).then(a).catch(o)
                }).catch(o)
            })
        }

        function m(e, t, r, a, o) {
            return r instanceof Object && (o = r, r = void 0), a instanceof Object && (o = a, a = void 0), B("setViewAtTime", {
                mapcompId: e.comp.id,
                view: t,
                forceKeyframe: r,
                time: a,
                additionalOptions: o
            })
        }

        function f(e, t, r, a) {
            return B("setViewsAtTimes", {
                mapcompId: e.comp.id,
                views: t,
                netTimes: r,
                additionalOptions: a
            })
        }

        function d(e, t) {
            var r, a, o, n;
            return 1 == t.length && t[0].properties && t[0].properties.GEOlayersView ? (n = t[0].properties.GEOlayersView, r = t[0].properties.GEOlayersMapcompSize || [1920, 1080], a = [e.comp.width, e.comp.height], n.zoom = mapcompHelpers.clipZoom((n.zoom || 0) - Math.max(zoomDiffByResolution(a[0], r[0]), zoomDiffByResolution(a[1], r[1])), e)) : (o = geojsonHelpers.getBbox(t), (n = getViewFromBbox(o, e.comp.width, e.comp.height, e.view && e.view.bearing)).zoom = mapcompHelpers.clipZoom(n.zoom, e)), n
        }

        function g(e, t, r, a) {
            return B("snapSelectedLayersToMap", {
                mapcompId: e.comp.id,
                coordinates: t,
                netCoordTimes: r,
                additionalOptions: a
            })
        }

        function r(e) {
            return extendObj({
                drawInsideMapcomp: !1,
                autoStrokeWidth: !1,
                simplify: !0,
                simplyfyByZoomRange: !1,
                useTopoSimplificationIfPossible: !1,
                simplificationZoomOffset: 0,
                individualLayers: !1,
                autoChangeRenderer: !1,
                addTrimPaths: !1,
                duration: 10,
                dateBorderCopy: !1,
                dashThreshold: 1,
                absoluteZScale: !1,
                castsShadows: !1,
                acceptsShadows: !1,
                lockLayerTransforms: !1
            }, e || {})
        }

        function o(e, t, r) {
            return new Promise(function(n, i) {
                B("snapshotComp", {
                    compId: e && e.id || void 0,
                    optTime: t,
                    minDimensions: r
                }).then(function(t) {
                    var e, r = 20,
                        a = -1,
                        o = function() {
                            try {
                                e = fs.statSync(t)
                            } catch (e) {}
                            e && e.size && e.size == a ? fileImport.require("image", !1, t).then(function(e) {
                                n(e), fs.unlink(t, function() {})
                            }).catch(i) : (a = e && e.size || -1, 0 < r ? (r--, setTimeout(o, 500)) : i(new Error("Image rendering timed out")))
                        };
                    o()
                }).catch(i)
            })
        }
        var n, h = {},
            y = function() {
                return n && n.projectPath || null
            },
            S = function(a, e, r) {
                var o, n, i = [];
                return e.forEach(function(e, t) {
                    var r = d(a, [e]);
                    o && i.push({
                        view1: n,
                        view2: r,
                        viewBetween: d(a, [e, o])
                    }), o = e, n = r
                }), new Promise(function(e, t) {
                    Promise.all(i.map(function(e) {
                        return B("animateViewBetweenFeatures", {
                            mapcompId: a.comp.id,
                            animation: e,
                            additionalOptions: r
                        })
                    })).then(function(e) {
                        return a.view = e[0], C(a)
                    }).then(e).catch(t)
                })
            },
            b = function(r, a, o, n, i) {
                return o instanceof Object && (i = o, o = void 0), n instanceof Object && (i = n, n = void 0), new Promise(function(e, t) {
                    m(r, a, o, n, i).then(function(e) {
                        return r.view = e, C(r, n)
                    }).then(e).catch(t)
                })
            },
            v = function(x, D, r, N) {
                if (N = N || function() {
                        return !0
                    }, r = r || {
                        onlyCurrentFrame: !1,
                        previewQuality: !1,
                        onlyWorkArea: !1,
                        purgeImageryCache: !1
                    }, -1 == x.status.id) return Promise.reject(new Error("Previewing active"));
                if (licensingOptions.isTrial && gl.counters.sourceReq && gl.counters.sourceReq > gl.sourceReqL) return Promise.reject(new Error("You reached the data download limit for the free trial. Imagery won't be rendered anymore. Please purchase GEOlayers if you want to continue your work."));
                if (!x.data.imagery && !x.data.mapcompLabels) return mapcompHelpers.setMapcompStatus(x, 2, {
                    megapixelStr: 0,
                    labelsNr: 0
                }), Promise.resolve(x);
                var c = [];
                return new Promise(function(i, t) {
                    var P = x.data.imgBlendDur || .1,
                        T = preferences.finalizationBaseSampleRate || 3,
                        e = mapcompHelpers.getZlDiffFromQuality(x) || -.15,
                        s = {
                            lockMapcompLabelLayers: preferences.lockMapcompLabelLayers,
                            maxMapcompLabelsToAdd: preferences.mapcompLabelsMaxMapcompLabelsToAdd,
                            safeFrameBuffer: Math.min(x.comp.width, x.comp.height) * Math.max(-.5, Math.min(.5, getPropWithFallback("mapcompLabelsSaveFrameBuffer", x.data, preferences, 0))),
                            blendoutDurationThrashhold: r.onlyCurrentFrame ? 0 : Math.max(x.data.labelBlendDur, Math.min(10, getPropWithFallback("mapcompLabelsBlendoutDurationThrashhold", x.data, preferences, 2))),
                            blendTime: !r.onlyCurrentFrame && x.data.labelBlendDur || .1,
                            labelBuffer: Math.min(x.comp.width, x.comp.height) * Math.max(0, Math.min(.5, getPropWithFallback("mapcompLabelsLabelBuffer", x.data, preferences, .01))),
                            sampleRateDur: Math.max(P, Math.max(.1, Math.min(10, getPropWithFallback("mapcompLabelsSampleRateDur", x.data, preferences, 1))))
                        },
                        L = gl.globalInterpolationTileSize;
                    x.comp.width * x.comp.height > gl.tileSizeIncrementPixelBorder && (L = 1024);
                    var l, k = 0,
                        E = "0",
                        A = [],
                        p = 0;
                    mapcompHelpers.setMapcompStatus(x, 1, {
                        progress: {
                            percentage: 10,
                            description: "analyze Mapcomp"
                        }
                    }), D && D(x.status), B("analyseMapcomp", {
                        mapcompId: x.comp.id,
                        zlDiff: e,
                        sampleRate: T,
                        additionalOptions: r
                    }).then(function(e) {
                        var O = e.analyseSet,
                            F = e.tilesInComp;
                        N() || t(new Error("Finalization canceled"));
                        (x.data.imagery ? (mapcompHelpers.setMapcompStatus(x, 1, {
                            progress: {
                                percentage: 20,
                                description: "calculate imagery sources (" + String(e.analyseSet.length) + " samples)"
                            }
                        }), D && D(x.status), new Promise(function(t, r) {
                            var a, o, n, i, s, l, p, c, u, m, f, d = [],
                                g = [],
                                h = getMinZoomFromStyleInterface(x.styleInterface);

                            function y(r) {
                                return new Promise(function(e, t) {
                                    Promise.all(r.map(function(r) {
                                        var a = getTilesPath() + getTileSourceIdStr(r, x.styleInterface.id) + "." + (x.styleInterface.fileFormat || "png");
                                        return fs.existsSync(a) ? (r.src = a, Promise.resolve(r)) : new Promise(function(t, e) {
                                            mapboxGlTileRenderer.renderTileToFile(r, x.styleInterface, a).then(t).catch(function(e) {
                                                glLogger.error("renderAndAddTiles", e), A.push(r), t(r)
                                            })
                                        })
                                    })).then(function(e) {
                                        return j(x, e)
                                    }).then(e).catch(t)
                                })
                            }
                            O.forEach(function(e, t) {
                                m = e.time, n = clipOnlyToMaxZoomForMapcompWrapperAndStyleInterface(e.zoom, x), f = O[t - 1] && m - O[t - 1].time || x.containingComp.frameDuration * T, a = h <= n ? tilecalculation.getTileRequirementByViewPointsAndZoom(e.viewPoints, n, L) : [], o = [];
                                var r = function(e, t) {
                                    for (var r = t || 0; r < O.length; r++)
                                        if (O[r].time >= e) return O[r];
                                    return null
                                }(m + P, t);
                                r && (i = clipOnlyToMaxZoomForMapcompWrapperAndStyleInterface(r.zoom, x)) == n - 1 && (c = i - n, p = P || 0, u = i), s && n != s && (g.push({
                                    fromTime: l || m - Math.max(x.containingComp.frameDuration, f),
                                    fromZoom: s,
                                    toTime: m,
                                    toZoom: n,
                                    viewPoints: e.viewPoints
                                }), u = s < n ? (c = n - s, p = P || 0, n) : n == s - 1 ? (c = n - s, n) : void(c = p = 0)), 0 < p && (0 < c ? a.forEach(function(e) {
                                    o = o.concat(tilecalculation.getTileAryDiff([tilecalculation.getParentTileLevel(e, c)], o))
                                }) : c < 0 && (a[0].zNormalized > u ? a.forEach(function(e) {
                                    o = o.concat(tilecalculation.getTileAryDiff([tilecalculation.getParentTile(e)], o))
                                }) : a.forEach(function(e) {
                                    o = o.concat(tilecalculation.getTileAryDiff(tilecalculation.getChildTiles(e), o))
                                })), o = o.filter(function(e) {
                                    return e.zNormalized >= h
                                }), p -= Math.max(x.containingComp.frameDuration, f)), s = n, l = m, d = d.concat(tilecalculation.getTileAryDiff(a.concat(o), d))
                            }), k = d[0] && d.length * Math.pow(d[0].size, 2) || 0, E = parseFloat(k / 1e6).toFixed(1);
                            var S, e = tilecalculation.optimizeTileRequirement(d),
                                e = tilecalculation.tilesInBbox(mapcompHelpers.getImageryBounds(x), e),
                                b = tilecalculation.getTileAryDiff(e, F),
                                v = tilecalculation.getTileAryDiff(F, e),
                                w = b,
                                M = [],
                                I = [],
                                C = [];
                            e && e.length > preferences.maxTilesForFinalization ? r(new Error("Too many tiles. The imagery coverage is too large for a single Mapcomp. Please consider splitting your animation to multiple Mapcomps.")) : ((S = tilecalculation.splitTileAryToPackagesByPixel(w, mapboxGlTileRenderer.maxRenderers)).forEach(function(e) {
                                I.push(y), C.push(e)
                            }), I.reduce(function(e, t, r) {
                                return e.then(function(e) {
                                    return e instanceof Array && (M = M.concat(e)), N() ? (mapcompHelpers.setMapcompStatus(x, 1, {
                                        progress: {
                                            percentage: 20 + r / S.length * 50,
                                            description: "render and import imagery (" + E + " Mpx)"
                                        }
                                    }), D && D(x.status), t(C[r])) : Promise.reject(new Error("Finalization canceled"))
                                })
                            }, G(x, v)).then(function(e) {
                                N() ? (mapcompHelpers.setMapcompStatus(x, 1, {
                                    progress: {
                                        percentage: 70,
                                        description: "blend imagery"
                                    }
                                }), D && D(x.status), M.concat(e).filter(function(e) {
                                    return e
                                }), B("blendZoomlevels", {
                                    mapcompId: x.comp.id,
                                    zoomlevelsByTime: g,
                                    blendTime: P,
                                    sampleRate: T
                                }).then(t).catch(t)) : r(new Error("Finalization canceled"))
                            }).catch(r))
                        })) : (G(x, e.tilesInComp).catch(glLogger.log), Promise.resolve())).then(function() {
                            if (l = !0, x.data.mapcompLabels) {
                                if (l = mapcompLabelApi.available(x), mapcompHelpers.setMapcompStatus(x, 1, {
                                        progress: {
                                            percentage: 75,
                                            description: "load label data"
                                        }
                                    }), D && D(x.status), N()) {
                                    var r, a, t = O.filter(function(e, t) {
                                        return (a = !r || t == O.length - 1 || e.time > r.time + s.sampleRateDur && !isViewSimilar(e.view, r.view)) && (r && t == O.length - 1 && isViewSimilar(e.view, r.view) && (e.time = r.time + Math.min(.1, s.sampleRateDur)), r = e), a
                                    });
                                    return new Promise(function(i, e) {
                                        mapcompLabelHelper.getLabelFeaturesFromViews(t, x, function(e, t) {
                                            baseControllerScope().safeApply(function() {
                                                mapcompHelpers.setMapcompStatus(x, 1, {
                                                    progress: {
                                                        percentage: e || 75,
                                                        description: t || "load label data"
                                                    }
                                                })
                                            })
                                        }, N).then(function(t) {
                                            p = t.errorCount;
                                            var r, a, o, n = [];
                                            t.featureIdsByTimeAry.forEach(function(e) {
                                                var t;
                                                r ? (a = [], t = n[n.length - 1], a = JSON.parse(JSON.stringify(t.featureIds)), o = a.length, e.featureIds.forEach(function(e) {
                                                    a.indexOf(e) < 0 && a.push(e)
                                                }), .5 * e.featureIds.length < a.length - o || 100 < a.length ? n.push(e) : t.featureIds = a) : n.push(e), r = e
                                            }), n.forEach(function(e) {
                                                e.featureIds = mapcompLabelHelper.sortFeatureIdAry(e.featureIds, t.features, parseInt(.75 * s.maxMapcompLabelsToAdd))
                                            }), t.featureIdsByTimeAry = n.filter(function(e, t) {
                                                return !n[t + 1] || 0 == t || e.time + s.blendoutDurationThrashhold <= n[t + 1].time
                                            }), i(t)
                                        }).catch(function(e) {
                                            glLogger.error("getLabelFeaturesFromViews", e), i({
                                                features: []
                                            })
                                        })
                                    })
                                }
                                return Promise.reject(new Error("Finalization canceled"))
                            }
                            return Promise.resolve(!1)
                        }).then(function(e) {
                            return e ? 0 < e.features.length ? (c = e.features, N() ? (mapcompHelpers.setMapcompStatus(x, 1, {
                                progress: {
                                    percentage: 80,
                                    description: "add labels (" + String(e.featureIdsByTimeAry.length) + " view" + (1 < e.featureIdsByTimeAry.length ? "s" : "") + ")"
                                }
                            }), D && D(x.status), r.onlyCurrentFrame ? B("addMapcompLabels", {
                                mapcompId: x.comp.id,
                                features: e.features.splice(0, 50),
                                timeSpan: void 0,
                                removeUnused: !0,
                                removeAll: !0
                            }) : B("addMapcompLabelsAtTimeSpans", {
                                mapcompId: x.comp.id,
                                featureIdsAndRefByTime: e,
                                removeUnused: !0,
                                blendingOptions: s
                            })) : Promise.reject(new Error("Finalization canceled"))) : B("addMapcompLabels", {
                                mapcompId: x.comp.id,
                                features: [],
                                timeSpan: void 0,
                                removeUnused: !0,
                                removeAll: !0
                            }) : Promise.resolve([])
                        }).then(function(e) {
                            e.forEach(function(e) {
                                var t = getItemById(c, e.id);
                                e.localizedName = t && t.properties && t.properties.localizedName || e.name
                            }), I(x, e);
                            var t = A.length;
                            0 < t ? mapcompHelpers.setMapcompStatus(x, 3, {
                                message: String(t) + " Tile(s) couldn't be rendered"
                            }) : l ? p ? mapcompHelpers.setMapcompStatus(x, 3, {
                                message: "Label data for " + String(p) + " view(s) couldn't be loaded"
                            }) : mapcompHelpers.setMapcompStatus(x, 2, {
                                megapixelStr: E,
                                labelsNr: e && e.length || 0
                            }) : mapcompHelpers.setMapcompStatus(x, 3, {
                                message: "Mapcomp Label Data not licensed. Switch off Mapcomp Labels by toggling the 'A' icon in the Mapcomp list or in your Mapcomp's settings to get rid of this error."
                            }), D && D(x.status), u(x);
                            var r, a, o = x.data.imagery && mapStyler.getProviderAttribution(x.styleInterface, O) || "",
                                n = x.data.mapcompLabels && mapcompLabelApi.get(x) && mapcompLabelApi.get(x).attribution || "";
                            n && n.length && (r = function(e, t) {
                                return -1 < replaceAll(replaceAll(t.toUpperCase().trim(), " ", ""), "Â©", "").indexOf(replaceAll(replaceAll(e.toUpperCase().trim(), " ", ""), "Â©", ""))
                            }, o instanceof Array ? o.forEach(function(e) {
                                0 == e.imageryProviderAttributions.filter(function(e) {
                                    return r(n, e)
                                }).length && e.imageryProviderAttributions.push(n)
                            }) : r(n, o) || (o = (o.length ? o + " / " : "") + n)), a = o, B("setProviderAttribution", {
                                mapcompId: x.comp.id,
                                textsByTime: a
                            }).catch(glLogger.log), aespwrapper.aesp.analytics.event("finalize", {
                                statusDescription: x.status.description,
                                imageryMpx: E.split(".")[0],
                                labelNr: String(e.length)
                            }), i(x), W()
                        }).catch(function(e) {
                            mapcompHelpers.setMapcompStatus(x, 3, {
                                message: e.message || "error finalizing"
                            }), D && D(x.status), u(x), t(e)
                        })
                    }).catch(t)
                })
            },
            w = {},
            M = {},
            I = function(e, t) {
                (t = JSON.parse(JSON.stringify(t))).sort(function(e, t) {
                    return e.name.localeCompare(t.name)
                }), baseControllerScope().recentMapcompLabelsByMapcompId["m" + String(e.comp.id)] = t || []
            },
            C = function(l, i, r, s) {
                if (1 == l.status.id) return Promise.reject(new Error("Finalization active"));
                if (licensingOptions.isTrial && gl.counters.sourceReq && gl.counters.sourceReq > gl.sourceReqL) return Promise.reject(new Error("Datarequest limit for free trial reached. Imagery won't be rendered anymore."));
                w["m" + String(l.comp.id)] ? w["m" + String(l.comp.id)]++ : w["m" + String(l.comp.id)] = 1;
                var a = w["m" + String(l.comp.id)],
                    o = l.status.id;
                return mapcompHelpers.setMapcompStatus(l, -1), new Promise(function(e, t) {
                    B("getPreviewTileRequirementAtTime", {
                        mapcompId: l.comp.id,
                        minzoom: getMinZoomFromStyleInterface(l.styleInterface),
                        maxzoom: getMaxZoomFromStyleInterface(l.styleInterface),
                        optTime: i
                    }).then(function(s) {
                        return l.viewPoints = s.viewPoints, l.view = s.view, l.comp.id == (baseControllerScope().isMapcompWrapperSelected() && baseControllerScope().selectedMapcompWrapper.comp.id || 0) && baseControllerScope().updateMainUiMapMapcompView(l), l.data.imagery && a == w["m" + String(l.comp.id)] ? new Promise(function(t, e) {
                            function r(r) {
                                return new Promise(function(e, t) {
                                    Promise.all(r.map(function(r) {
                                        var a = getTilesPath() + getTileSourceIdStr(r, l.styleInterface.id) + "." + (l.styleInterface.fileFormat || "png");
                                        return fs.existsSync(a) ? (r.src = a, Promise.resolve(r)) : new Promise(function(t, e) {
                                            mapboxGlTileRenderer.renderTileToFile(r, l.styleInterface, a).then(t).catch(function(e) {
                                                glLogger.error("mapboxGlTileRenderer.renderTileToFile", e), t(r)
                                            })
                                        })
                                    })).then(function(e) {
                                        return j(l, e)
                                    }).then(e).catch(t)
                                })
                            }
                            var a = s.tiles,
                                o = [],
                                n = [],
                                i = [];
                            splitAryToPackages(a, mapboxGlTileRenderer.maxRenderers).forEach(function(e) {
                                n.push(r), i.push(e)
                            }), n.reduce(function(e, t, r) {
                                return e.then(function(e) {
                                    return e instanceof Array && (o = o.concat(e)), t(i[r])
                                })
                            }, Promise.resolve()).then(function(e) {
                                t(e)
                            }).catch(e)
                        }) : Promise.resolve()
                    }).then(function() {
                        return !l.data.mapcompLabels || !r && M["m" + String(l.comp.id)] && isViewSimilar(M["m" + String(l.comp.id)], l.view) || a != w["m" + String(l.comp.id)] ? Promise.resolve() : (M["m" + String(l.comp.id)] = l.view, new Promise(function(r, a) {
                            var o = !1,
                                n = setTimeout(function() {
                                    o = !0, r()
                                }, 4e3);
                            mapcompLabelHelper.getLabelFeaturesFromViews([{
                                view: l.view,
                                viewPoints: l.viewPoints
                            }], l).then(function(t) {
                                var e;
                                n && clearTimeout(n), o || (e = t.featureIdsByTimeAry[0].featureIds.map(function(e) {
                                    return getItemById(t.features, e)
                                }), B("addMapcompLabels", {
                                    mapcompId: l.comp.id,
                                    features: e.splice(0, 10),
                                    timeSpan: i ? [i, i] : void 0,
                                    removeUnused: !0,
                                    removeAll: s
                                }).then(r).catch(a))
                            }).catch(r)
                        }))
                    }).then(function() {
                        mapcompHelpers.setMapcompStatus(l, 0), o != l.status.id && u(l), e(l)
                    }).catch(t)
                })
            },
            j = function(e, t) {
                return B("addTiles", {
                    mapcompId: e.comp.id,
                    tiles: t,
                    additionalOptions: {
                        samplingDraft: e.styleInterface.samplingDraft
                    }
                })
            },
            G = function(e, t) {
                return B("removeTiles", {
                    mapcompId: e.comp.id,
                    tiles: t
                })
            },
            O = function(e, t) {
                return B("revealMapcomp", {
                    mapcompId: e.comp.id,
                    mode: t
                })
            },
            F = function(e, t, r, a) {
                var o, n, i = 1e3;
                if (n = !(s = geojsonHelpers.useTimedCoordinates(t)) || a || preferences.forceFirstSimplificationForAnimatedSnappedLayer ? geojsonHelpers.simplifyForMapcomp(t, e, {
                        quality: a || gl.defaultSimplificationQuality
                    })[0] : geojsonHelpers.normalizeAndGetFeatures(t)[0]) {
                    for (var s, l, p, c, u, m, f, d = geojsonHelpers.getLineCoordinates(n), i = (s = geojsonHelpers.useTimedCoordinates(n, d)) ? preferences.maxCoordinatesForAnimatedSnappedLayer : preferences.maxCoordinatesForAnimatedSnappedLayerRoving; d.length > i;) o = o && o / Math.max(1.5, d.length / i) || a || .25, n = geojsonHelpers.simplifyForMapcomp(n, e, {
                        quality: o
                    })[0], d = geojsonHelpers.getLineCoordinates(n);
                    s ? (l = geojsonHelpers.getTimeFromCoordTime(n.properties.coordTimes[0]), p = n.properties.coordTimes.map(function(e) {
                        return geojsonHelpers.getTimeFromCoordTime(e) - l
                    })) : 1 < d.length && (c = null, u = 0, m = [], f = d.reduce(function(e, t, r) {
                        var a = [LonToPixelX(t[0], gl.globalMapSize), LatToPixelY(t[1], gl.globalMapSize)];
                        return c && (u = Math.sqrt(Math.pow(c[0] - a[0], 2) + Math.pow(c[1] - a[1], 2))), c = a, m.push(e + u), e + u
                    }, 0), p = m.map(function(e) {
                        return e * r / f * 1e3
                    })), 1 == d.length && (d = d[0], p = void 0)
                } else d = geojsonHelpers.getLabelCoordinates(t);
                return {
                    coordinates: d,
                    netCoordTimes: p
                }
            },
            P = function(e) {
                return G(e).then(function() {
                    return mapcompHelpers.removeStyleInterfaceTileFiles(e.styleInterfaceId)
                })
            },
            T = function(e, t) {
                B("updateRecentProjects", {
                    recentProjects: preferences && preferences.recentProjects || [],
                    maxRecentProjects: preferences && preferences.maxRecentProjects || 10,
                    onlyIfProjectIsNew: e,
                    forceSnapshot: t
                }).then(function(e) {
                    var t = e.recentProjects,
                        r = e.currentProjectPath;
                    preferences.recentProjects = function(e) {
                        for (var t, r, a = 0; a < e.length; a++) t = e[a], fs.existsSync(t.projectPath) || (e.splice(a, 1), a--);
                        return allRecentSnapshots = getMatchingDirFiles(gl.userPath, /recent.*.png$/), r = e.map(function(e) {
                            return e.snapshotPath
                        }), allRecentSnapshots.filter(function(e) {
                            return -1 == r.indexOf(e)
                        }).forEach(function(e) {
                            fs.unlink(e, function() {})
                        }), e
                    }(t), r && a({
                        name: path.basename(r),
                        projectPath: r
                    })
                }).catch(function(e) {})
            },
            W = function() {
                B("setAEprefs", {
                    name: "counters",
                    data: gl.counters
                }).catch(glLogger.log)
            };
        return {
            run: B,
            createMapcomp: function(a, o) {
                return new Promise(function(e, t) {
                    var r;
                    B("createMapcomp", {
                        mapcompWrapper: a,
                        mapcompTemplateAepName: o
                    }).then(function(e) {
                        return r = s(e), C(e)
                    }).then(function(e) {
                        return O(r)
                    }).then(function() {
                        T(), e(r)
                    }).catch(t)
                })
            },
            removeMapcomp: function(e) {
                return B("removeMapcomp", {
                    mapcompId: e.comp.id
                })
            },
            revealMapcomp: O,
            revealItem: function(e, t) {
                return B("revealItem", {
                    itemId: e.id,
                    revealInProject: t
                })
            },
            revealLabelTemplateColorsComp: function(e, t) {
                return B("revealLabelTemplateColorsComp", {
                    itemId: e.id,
                    revealInProject: t
                })
            },
            revealMapcompLabelTemplates: function(e, t) {
                return B("revealMapcompLabelTemplates", {
                    mapcompId: e.comp.id,
                    io: t
                })
            },
            finalize: function(r, a, o, n) {
                return o.purgeImageryCache ? new Promise(function(e, t) {
                    P(r).then(function(e) {
                        return v(r, a, o, n)
                    }).then(e).catch(t)
                }) : v(r, a, o, n)
            },
            previewAtTime: C,
            addTiles: j,
            getMapcompWrappers: function() {
                return new Promise(function(t, e) {
                    B("getMapcompWrappers", {
                        loadedMapcompStyleInterfaceIds: i()
                    }).then(function(e) {
                        T(!0), t(e.map(s))
                    }).catch(function(e) {
                        glLogger.error("getMapcompWrappers", e), t([])
                    })
                })
            },
            getMapcompWrapper: l,
            setViewAtTime: m,
            setViewsAtTimes: f,
            fitViewAtTime: function(e, t, r, a, o) {
                r instanceof Object && (o = r, r = void 0), a instanceof Object && (o = a, a = void 0);
                var n = d(e, t);
                return b(e, n, r, a, o)
            },
            setViewAtTimeAndPreview: b,
            updateMapPivot: u,
            setViewKeyframes: function(e, t, r, a) {
                return B("setViewKeyframes", {
                    mapcompId: e.comp.id,
                    viewKeyframes: t,
                    reveal: r,
                    additionalOptions: a
                })
            },
            purgeMapcompTileCache: P,
            snapSelectedLayersToMap: g,
            snapSelectedLayersToFeature: function(e, t, r, a) {
                var o, n, i;
                return t ? (r ? (i = (o = F(e, t, a.duration)).coordinates, n = o.netCoordTimes) : i = geojsonHelpers.getLabelCoordinates(t), g(e, i, n, a)) : Promise.reject(new Error("Please select a Feature in the Browser"))
            },
            getLabelTemplates: function() {
                return B("getLabelTemplates", {})
            },
            addLabel: function(e, t, r, a, o) {
                var n, i, s, l = JSON.parse(JSON.stringify(r.properties));
                return l.GEOlayersDisplayName = geojsonHelpers.getFeatureName(r), o && o.nameSubstitutionTable && (l.GEOlayersDisplayName = substituteName(l.GEOlayersDisplayName, o.nameSubstitutionTable) || l.GEOlayersDisplayName), a ? (s = (n = F(e, r, o.duration)).coordinates, i = n.netCoordTimes) : s = geojsonHelpers.getLabelCoordinates(r), B("addLabel", {
                    mapcompId: e.comp.id,
                    labelCompId: t.comp.id,
                    data: l,
                    coordinates: s,
                    netCoordTimes: i,
                    additionalOptions: o
                })
            },
            getLabelFeatures: function(e, t) {
                return B("getLabelFeatures", {
                    mapcompId: e.comp.id,
                    mode: t
                })
            },
            swapSelectedLabels: function(e, t, r) {
                return B("swapSelectedLabels", {
                    mapcompId: e.comp.id,
                    labelCompId: t.comp.id,
                    additionalOptions: r
                })
            },
            drawFeatures: function(a, o, n, p, i, c) {
                return o = geojsonHelpers.normalizeAndGetFeatures(o), p = r(p), i = i || function(r) {
                        return new Promise(function(e, t) {
                            e(r)
                        })
                    },
                    function() {
                        if (p.simplify) {
                            isFunction(c) && c({
                                description: "simplifying features..."
                            });

                            function r(e, i, s, l) {
                                return new Promise(function(r, a) {
                                    function t(t) {
                                        return geojsonHelpers.simplifyForZoomAsync(e, i, {
                                            quality: s,
                                            useTopoSimplificationIfPossible: t
                                        }, isFunction(c) ? function(e) {
                                            e.title = t ? "simplifying topology..." : "simplifying features...", e.cancel = n.cancel, e.cancelBtnText = t ? "Simplify faster! (inaccurate)" : "Cancel", c(e)
                                        } : void 0)
                                    }

                                    function o(e) {
                                        var t;
                                        e.length < 1 ? a(new Error(l)) : (t = turf.featureCollection(e), r(t))
                                    }
                                    var n = t(p.useTopoSimplificationIfPossible);
                                    n.promise.then(function(e) {
                                        o(e)
                                    }).catch(function(e) {
                                        p.useTopoSimplificationIfPossible && e.message === gl.userCanceledTaskErrorMessage && t(!1).promise.then(function(e) {
                                            o(e)
                                        }).catch(a)
                                    })
                                })
                            }
                            return p.simplyfyByZoomRange ? B("getZoomRange", {
                                mapcompId: a.comp.id,
                                sampleRate: 2 * preferences.finalizationBaseSampleRate || 10,
                                additionalOptions: e || {}
                            }).then(function(e) {
                                var t = Math.min(e.max + (p.simplificationZoomOffset || 0), gl.globalMaxZoom);
                                return r(o, t, gl.defaultSimplificationQuality, "Features are too small for your animation. In your max zoom there is still no feature bigger than a pixel. You can draw features without simplifying its geometry though.")
                            }) : l(a).then(function(e) {
                                var t = Math.min(e.view.zoom + (p.simplificationZoomOffset || 0), gl.globalMaxZoom);
                                return r(o, t, gl.defaultSimplificationQuality, "Features are too small for your current view. You can zoom in further or draw the feature without simplifying its geometry.")
                            })
                        }
                        return Promise.resolve(turf.featureCollection(o));
                        var e
                    }().then(function(e) {
                        return p.addTrimPaths && e.features.forEach(function(r) {
                            var e = geojsonHelpers.getLineCoordinates(r);
                            if (geojsonHelpers.useTimedCoordinates(r, e)) {
                                if (e.length > preferences.maxCoordinatePercentagesForAnimatedShapeLayer) {
                                    for (var t = [], a = Math.ceil(e.length / preferences.maxCoordinatePercentagesForAnimatedShapeLayer), o = 0; o < e.length - 1; o += a) t.push(e[o]);
                                    t.push(e[e.length - 1])
                                } else t = e;
                                var n = null,
                                    i = 0,
                                    s = [],
                                    l = geojsonHelpers.getTimeFromCoordTime(r.properties.coordTimes[0]),
                                    p = t.reduce(function(e, t, r) {
                                        var a = [LonToPixelX(t[0], gl.globalMapSize), LatToPixelY(t[1], gl.globalMapSize)];
                                        return n && (i = Math.sqrt(Math.pow(n[0] - a[0], 2) + Math.pow(n[1] - a[1], 2))), n = a, s.push(e + i), e + i
                                    }, 0);
                                r.properties.GEOlayersCoordPercentages = t.map(function(e, t) {
                                    return {
                                        netTime: geojsonHelpers.getTimeFromCoordTime(r.properties.coordTimes[t]) - l,
                                        percentage: 100 * s[t] / p
                                    }
                                })
                            }
                        }), p.offsetTime && (geojsonHelpers.addFeatureTimeOffsetProps(e.features), p.individualLayers = !0, p.useFeatureTimes = !0), e.features.forEach(function(e) {
                            e.properties.GEOlayersDisplayName = geojsonHelpers.getFeatureName(e)
                        }), geojsonHelpers.getBbox(e, !0), new Promise(function(t, r) {
                            p.featureAnimationDuration = preferences.featureAnimationDuration, i(e).then(function(e) {
                                isFunction(c) && c({
                                    description: "drawing features..."
                                }), B("drawFeatures", {
                                    mapcompId: a.comp.id,
                                    featureCollection: e,
                                    drawingOptions: n,
                                    additionalOptions: p
                                }).then(t).catch(r)
                            }).catch(function(e) {
                                t([])
                            })
                        })
                    })
            },
            applyDrawingOptionToSelectedLayers: function(e, t) {
                return t = r(t), B("applyDrawingOptionToSelectedLayers", {
                    drawingOption: e,
                    additionalOptions: t
                })
            },
            addCanvasShapeLayer: function(e, t) {
                return B("addCanvasShapeLayer", {
                    mapcompId: e.comp.id,
                    additionalOptions: t
                })
            },
            animateViewAlongFeature: function(r, e, a) {
                var t = geojsonHelpers.isFeaturecollection(e) ? turf.lineString(e.features.map(function(e) {
                        return geojsonHelpers.getLabelCoordinates(e)
                    })) : e instanceof Array && 1 < e.length ? turf.lineString(e.map(function(e) {
                        return geojsonHelpers.getLabelCoordinates(e)
                    })) : e,
                    o = F(r, t, a.duration, a && a.smoothen ? .0035 / (Math.min(r.comp.height, r.comp.width) / 1080) : .25);
                o.coordinates[0] instanceof Array || (o.coordinates = [o.coordinates]);
                var n = o.coordinates.map(function(e) {
                    return {
                        latitude: e[1],
                        longitude: e[0]
                    }
                });
                return new Promise(function(e, t) {
                    f(r, n, o.netCoordTimes || [0], a).then(function(e) {
                        return r.view = e, C(r)
                    }).then(e).catch(t)
                })
            },
            animateViewBetweenFeatures: S,
            animateViewToFeature: function(r, e, a) {
                var o;
                return o = e instanceof Array ? 1 < e.length ? turf.featureCollection(e) : e[0] : e, new Promise(function(e, t) {
                    l(r).then(function(e) {
                        var t = geojsonHelpers.buildViewFeature(e, "Current View");
                        return S(e, [t, o], a)
                    }).then(e).catch(t)
                })
            },
            repairMapcompExpressions: function(e) {
                return u(e, e.styleInterface, e.comp.name, {
                    repairExpressions: !0
                })
            },
            saveProjectData: function(e, t) {
                return B("saveProjectData", {
                    dataName: e,
                    data: t
                })
            },
            loadProjectData: function(e) {
                return B("loadProjectData", {
                    dataName: e
                })
            },
            addLabelTemplate: function() {
                return B("addLabelTemplate", {})
            },
            addLabelTemplateProject: function(e) {
                return B("addLabelTemplate", {
                    aepPath: e
                })
            },
            duplicateMapcompWithContainingComp: function(e, t, r) {
                var a = {
                    withContainingComp: !0,
                    newNames: r,
                    newContainingCompName: t
                };
                return B("duplicateMapcomp", {
                    mapcompId: e.comp.id,
                    additionalOptions: a
                }).then(function(e) {
                    return Promise.resolve(s(e))
                })
            },
            duplicateMapcomp: p,
            getMapcompLabelTemplateColors: function(e) {
                return B("getMapcompLabelTemplateColors", {
                    mapcompId: e.comp.id
                })
            },
            getMapcompLabelTemplateSpecs: function(e) {
                return B("getMapcompLabelTemplateSpecs", {
                    mapcompId: e.comp.id
                })
            },
            setMapcompLabelTemplateColors: function(e, t) {
                return B("setMapcompLabelTemplateColors", {
                    mapcompId: e.comp.id,
                    newColors: t
                })
            },
            swapMapcompLabelTemplateSet: function(e, t) {
                return B("swapMapcompLabelTemplateSet", {
                    mapcompId: e.comp.id,
                    setName: t
                })
            },
            applyMapcompLabelTemplateInterface: function(e, t) {
                return B("applyMapcompLabelTemplateInterface", {
                    mapcompId: e.comp.id,
                    mapcompLabelInterface: t
                })
            },
            refreshProviderattributionLayers: c,
            snapshotComp: o,
            getCompColors: function(r, a) {
                return new Promise(function(e, t) {
                    o(r, a, [512, 512]).then(colorLogic.getDataUrlColors).then(e).catch(function(e) {
                        t(new Error("You have no Composition selected or the current frame of your selected Composition is transparent. Please select a frame in a Composition where you can see something."))
                    })
                })
            },
            updateRecentProjects: function() {
                T(!1, !0)
            },
            openProject: function(e, t) {
                return B("openProject", {
                    filePath: e,
                    forceOpenTemplate: t
                }).then(function() {
                    a({
                        name: path.basename(e),
                        projectPath: e
                    })
                }).catch(glLogger.log)
            },
            closeProject: function() {
                return B("closeProject", {}).then(function() {
                    a(null)
                }).catch(glLogger.log)
            },
            newProject: function() {
                return B("newProject", {})
            },
            getCurrentProjectPath: y,
            createLocationPicker: function(e) {
                return B("createLocationPicker", {
                    mapcompId: e.comp.id
                })
            },
            removeLocationPicker: function() {
                return B("removeLocationPicker", {})
            },
            getLocationPickerGeoPosAndRemove: function(e) {
                return B("getLocationPickerGeoPosAndRemove", {
                    mapcompId: e.comp.id
                })
            },
            setViewerBusy: function(e) {
                return B("setViewerBusy", {
                    text: e
                })
            },
            resetViewerBeforeBusy: function() {
                return B("resetViewerBeforeBusy", {})
            },
            saveCounters: W,
            waterMaskMapcompSetupAfterCreation: function(e) {
                return B("waterMaskMapcompSetupAfterCreation", {
                    mapcompId: e.comp.id
                })
            },
            splitMapcompWrapper: function(o, n) {
                return new Promise(function(e, t) {
                    var r, a = o;
                    extendObj(n || {}, {
                        linkMapcomp: !0,
                        removeShapeLayers: !0
                    }), p(a, n && n.labelsMapcompWrapperName || a.comp.name + " Labels", n).then(function(e) {
                        return (r = e).data.imagery = !1, r.data.mapcompLabels = !0, r.data.providerAttributionAlignment = "none", u(r)
                    }).then(function() {
                        return c(r, 0)
                    }).then(function() {
                        return a.data.imagery = !0, a.data.mapcompLabels = !1, u(a)
                    }).then(function() {
                        return C(a)
                    }).then(function() {
                        return C(r)
                    }).then(function() {
                        e(r)
                    }).catch(t)
                })
            },
            importSetupProject: function(a) {
                return new Promise(function(e, t) {
                    var r;
                    B("importSetupProject", {
                        path: a,
                        loadedMapcompStyleInterfaceIds: i()
                    }).then(function(e) {
                        return r = e.map(s), Promise.all(r.map(C))
                    }).then(function() {
                        e(r)
                    }).catch(t)
                })
            },
            create3DLandscapeSetup: function(a, o) {
                return new Promise(function(e, t) {
                    var r;
                    B("create3DLandscapeSetup", {
                        path: a,
                        loadedMapcompStyleInterfaceIds: i(),
                        additionalOptions: o
                    }).then(function(e) {
                        return r = e.map(s), Promise.all(r.map(C))
                    }).then(function() {
                        e(r)
                    }).catch(t)
                })
            },
            importProject: function(a, o) {
                return new Promise(function(e, t) {
                    var r;
                    B("importProject", {
                        path: a,
                        loadedMapcompStyleInterfaceIds: i(),
                        additionalOptions: o
                    }).then(function(e) {
                        return r = e.map(s), Promise.resolve(r)
                    }).then(function() {
                        e(r)
                    }).catch(t)
                })
            },
            scriptingUnwatch: function() {
                csInterface.evalScript("geolayers3.unwatch();")
            },
            evalFile: function(t) {
                return B("evalFile", {
                    jsxFile: t
                }).catch(function(e) {
                    simpleAlert("Error evaluating script", t + ": " + e.message)
                })
            },
            evalStr: function(e) {
                return B("evalStr", {
                    jsxStr: e
                }).catch(function(e) {
                    simpleAlert("Error evaluating string", e.message)
                })
            },
            pickupStylesFromShapelayers: function() {
                return B("pickupStylesFromShapelayers")
            },
            pickupFeaturesFromShapelayers: function(e) {
                return B("pickupFeaturesFromShapelayers", {
                    additionalOptions: e
                })
            },
            getFeaturesFromSelectedLayers: function(e) {
                return B("getFeaturesFromSelectedLayers", {
                    additionalOptions: e
                })
            },
            createTemplateLabelsFromMapcompLabels: function(e) {
                return B("createTemplateLabelsFromMapcompLabels", {
                    mapcompId: e.comp.id
                })
            },
            openFileDir: function(e) {
                return B("openFileDir", {
                    filePath: e
                })
            },
            changeMapcompDuration: function(e, t) {
                return B("changeMapcompDuration", {
                    mapcompId: e.comp.id,
                    duration: t
                })
            },
            createDiagram: function(e, t) {
                return B("createDiagram", {
                    compId: e.id,
                    diagram: t
                })
            },
            updateDiagram: function(e, t) {
                return B("updateDiagram", {
                    compId: e.id,
                    diagram: t
                })
            },
            addComp: function(e) {
                return B("addComp", e)
            },
            removeItem: function(e) {
                return B("removeItem", {
                    itemId: e.id
                })
            },
            getContainingCompChain: function(e) {
                return B("getContainingCompChain", {
                    compId: e.id
                })
            },
            getRenderCandidates: function(e) {
                return B("getRenderCandidates", {
                    compIds: e.map(function(e) {
                        return e.containingComp.id
                    })
                })
            },
            addToRenderQueue: function(e, t) {
                return B("addToRenderQueue", {
                    compId: e.id,
                    additionalOptions: t
                })
            },
            queueInAme: function(e, t) {
                return B("queueInAme", {
                    compId: e.id,
                    additionalOptions: t
                })
            },
            checkProjectForErrors: function() {
                return B("checkProjectForErrors", {})
            }
        }
    }();
csInterface.addEventListener("com.markusbergelt.geolayers3.downloadFile", function(t) {
    downloadFile(t.data.sourceURI, t.data.destination).then(function(e) {
        csInterface.evalScript("mb_GEOlayers3.hostInterface.runAsyncJob(" + JSON.stringify(t.data.callbackJobID) + "," + JSON.stringify(e) + "," + JSON.stringify("fileDownloaded") + ");")
    }).catch(function(e) {
        glLogger.error("downloadFile", e), csInterface.evalScript("mb_GEOlayers3.hostInterface.cancelAsyncJob(" + JSON.stringify(t.data.callbackJobID) + "," + JSON.stringify("fileDownloaded") + ");")
    })
}), csInterface.addEventListener("com.markusbergelt.geolayers3.loggerLog", function(e) {
    glLogger.log(e.data.arg1, e.data.arg2, e.data.arg3)
}), csInterface.addEventListener("com.markusbergelt.geolayers3.windowLayoutState", function(e) {
    baseControllerScope().setWindowLayoutState(e.data.name)
});
var geolayersApi = function() {
        var r, s, a = (r = [], s = 1, {
            finalize: function(r) {
                var a = r && r.comps || [];
                return r = {
                    onlyCurrentFrame: r && r.onlyCurrentFrame || !1,
                    previewQuality: r && r.previewQuality || !1,
                    purgeImageryCache: r && r.purgeImageryCache || !1
                }, hostInterfaceAE.getMapcompWrappers().then(function(e) {
                    var t = e.filter(function(e) {
                        return !a || !a.length || !(!getItemById(a, e.comp.id) && !getItemById(a, e.containingComp.id))
                    }).map(function(e, t) {
                        return function() {
                            return hostInterfaceAE.finalize(e, function(e) {}, r)
                        }
                    });
                    return t.length ? promiseSerial(t) : Promise.reject(new Error("no mapcomps to finalize"))
                })
            },
            fetchJson: o,
            fetchText: function(r) {
                return new Promise(function(t, e) {
                    fetch(r.url, r.initObj).then(function(e) {
                        return e.text()
                    }).then(function(e) {
                        t(e)
                    }).catch(e)
                })
            },
            geocode: n,
            addToBrowser: t,
            clearBrowser: function() {
                return browserControllerScope().clearBrowser(), Promise.resolve(!0)
            },
            removeBrowserSelection: i,
            getBrowserSelection: function(e) {
                var t = JSON.parse(JSON.stringify(geojsonHelpers.normalizeAndGetFeatures(browserControllerScope().getSelectedItems(!0))));
                return e.fullGeometry || (t = t.map(function(e) {
                    return geojsonHelpers.convertToPoint(e)
                })), Promise.resolve(t)
            },
            modalEditObject: function(e) {
                return new Promise(function(t, r) {
                    modalsControllerScope().editData(e.data || {
                        Whoops: "You passed in an empty object to edit."
                    }, e.title || "Edit Object", e.message || "").then(function(e) {
                        setTimeout(function() {
                            t(e)
                        }, 750)
                    }).catch(function(e) {
                        setTimeout(function() {
                            r(e)
                        }, 750)
                    })
                })
            },
            modalActions: function(e) {
                return new Promise(function(r, t) {
                    modalsControllerScope().actionoptions(e.title || "Actions", e.message || "", (e.actions || []).map(function(e, t) {
                        return {
                            name: e,
                            do: function() {
                                setTimeout(function() {
                                    r(t)
                                }, 750)
                            }
                        }
                    }), function(e) {
                        setTimeout(function() {
                            t(e)
                        }, 750)
                    })
                })
            },
            drawBrowserSelection: l,
            draw: function(e) {
                return t(e).then(function() {
                    return l(e)
                }).then(i)
            }
        });

        function o(e) {
            return fetchJson(e.url, e.initObj)
        }

        function n(e) {
            var t = (new Date).getTime(),
                a = ++s,
                o = r.length < 1 ? 1 : Math.max(0, r[r.length - 1].requestTime + 1e3 - t);

            function n(e) {
                for (var t = 0; t < r.length; t++)
                    if (r[t].id == e) {
                        r.splice(t, 1);
                        break
                    }
            }
            r.push({
                id: s,
                requestTime: t + o,
                requestStr: e.searchStr
            });
            var i = e.options && "combined" === e.options.apiName ? activeOnlineSearchApis(extendObj({
                noAlibiFeatures: !0
            }, e.options)) : null;
            return i = (i = i || (i = onlineSearchApis[e.options && e.options.apiName || "nominatim"]) && i(e.options || {})) || onlineSearchApis.nominatim(e.options || {}), new Promise(function(t, r) {
                setTimeout(function() {
                    i.getFeaturesByAddress(void 0, e.searchStr, extendObj(e.options || {}, {
                        createPointGeometry: !0
                    })).then(function(e) {
                        t(e), n(a)
                    }).catch(function(e) {
                        r(e), n(a)
                    })
                }, o)
            })
        }

        function t(e) {
            var r = e.addObj,
                a = e.options || {};
            return new Promise(function(t, e) {
                (r instanceof Object && geojsonHelpers.isGeoJson(r) ? browserControllerScope().addGeoJSONtoBrowserPendingPromise(function(e) {
                    return Promise.resolve(geojsonHelpers.importNormalization(r))
                }) : r instanceof Object && "overpass" == r.type && "string" == typeof r.query ? browserControllerScope().addGeoJSONtoBrowserPendingPromise(function(e) {
                    return overpass.query(r.query)
                }) : r instanceof Object && "osm" == r.type && "string" == typeof r.id ? browserControllerScope().addGeoJSONtoBrowserPendingPromise(function(e) {
                    return overpass.getById(r.id)
                }) : r instanceof Object && "geocode" == r.type && "string" == typeof r.query ? browserControllerScope().addGeoJSONtoBrowserPendingPromise(function(e) {
                    return new Promise(function(t, e) {
                        n({
                            searchStr: r.query,
                            options: r.options || {}
                        }).then(function(e) {
                            t(turf.featureCollection(e))
                        }).catch(e)
                    })
                }) : r instanceof Object && "geojsonurl" == r.type && isHttpLink(r.url) ? browserControllerScope().addGeoJSONtoBrowserPendingPromise(function(e) {
                    return new Promise(function(t, e) {
                        o(r).then(function(e) {
                            t(geojsonHelpers.importNormalization(e, getNameFromUrl(r.url)))
                        }).catch(e)
                    })
                }) : "string" == typeof r && isHttpLink(r) || "string" == typeof r ? browserControllerScope().importGeoJsonFromFilePromise(r) : Promise.reject(new Error("No valid addObj type."))).then(function(e) {
                    a.namingProp && geojsonHelpers.applyNamingProp(e, a.namingProp), a.name && geojsonHelpers.renameFeature(e, a.name), a.returnData ? (a.pointGeometries && (e = JSON.parse(JSON.stringify(e)), geojsonHelpers.normalizeAndGetFeatures(e).forEach(function(e) {
                        var t = geojsonHelpers.convertToPoint(e);
                        e.geometry = t.geometry
                    })), t(a.normalizeToFeatureArray ? geojsonHelpers.normalizeAndGetFeatures(e) : e)) : t(!0)
                }).catch(e)
            })
        }

        function i() {
            return browserControllerScope().removeSelectedFeatures(), Promise.resolve(!0)
        }

        function l(o) {
            var n = o.comp || {
                id: -1
            };
            return hostInterfaceAE.getMapcompWrappers().then(function(e) {
                var t = e.filter(function(e) {
                        return n.id === e.comp.id || n.id === e.containingComp.id
                    })[0] || baseControllerScope().selectedMapcompWrapper,
                    r = browserControllerScope().getSelectedFeatures(),
                    a = defaultDrawingOptions[0];
                return "number" == typeof o.options.shapeLayerStyle ? a = baseControllerScope().drawingOptions[o.options.shapeLayerStyle] || a : "string" == typeof o.options.shapeLayerStyle ? a = getItemById(baseControllerScope().drawingOptions, o.options.shapeLayerStyle, "name") || a : o.options.shapeLayerStyle instanceof Object && (a = drawingOptionHelpers.normalizeDrawingOption(o.options.shapeLayerStyle)), hostInterfaceAE.drawFeatures(t, r, [a], o.options || {})
            })
        }
        return csInterface.addEventListener("com.markusbergelt.geolayers3.geolayersScriptingApi", function(t) {
            baseControllerScope().setWindowLayoutStateBusy("scripting api: '" + t.data.functionName + "'");
            var e = a[t.data.functionName];
            e ? e(t.data.functionArgument).then(function(e) {
                baseControllerScope().resetToLastWindowLayoutState(), csInterface.evalScript("mb_GEOlayers3.hostInterface.runAsyncJob(" + JSON.stringify(t.data.callbackJobID) + "," + JSON.stringify({
                    error: null,
                    data: e
                }) + "," + JSON.stringify("api:" + t.data.functionName) + ");")
            }).catch(function(e) {
                baseControllerScope().resetToLastWindowLayoutState(), csInterface.evalScript("mb_GEOlayers3.hostInterface.runAsyncJob(" + JSON.stringify(t.data.callbackJobID) + "," + JSON.stringify({
                    error: e && e.message || "unknown error"
                }) + "," + JSON.stringify("api:" + t.data.functionName) + ");")
            }) : (baseControllerScope().resetToLastWindowLayoutState(), csInterface.evalScript("mb_GEOlayers3.hostInterface.runAsyncJob(" + JSON.stringify(t.data.callbackJobID) + "," + JSON.stringify({
                error: "function name does not exist"
            }) + "," + JSON.stringify("api:" + t.data.functionName) + ");"))
        }), a
    }(),
    fs = require("fs-extra"),
    path = require("path"),
    GLdefaults = function() {
        var e;
        return {
            basePath: ("\\" == (e = path.normalize(window.location.href.substring(location.href.indexOf("/"), location.href.lastIndexOf("/") + 1))).substr(0, 1) && (e = e.substring(1, e.length)), decodeURI(e)),
            userPath: function() {
                var t = path.normalize(process.env.APPDATA || ("darwin" == process.platform ? process.env.HOME + "/Library/Preferences" : "/var/local"));
                try {
                    fs.statSync(t)
                } catch (e) {
                    t = decodeURI(t)
                }
                return t + path.sep + "aescripts" + path.sep + "GEOlayers3" + path.sep
            }(),
            globalMapSize: Math.pow(2, 18),
            globalInterpolationTileSize: 512,
            globalMapSizeZoom: 18,
            globalMaxZoom: 23,
            mapcompDefaultName: "Mapcomp 1",
            projectDataDrawingOptionsName: "shapelayerstyles",
            projectDataPreferencesName: "preferences",
            projectDataLabelAndDrawingOptionsMapcompBlacklistsName: "labelandshapelayerstyleblacklists",
            tileSizeIncrementPixelBorder: 6e6
        }
    }(),
    mapcompHelpers = function() {
        function a(e, t) {
            if (e && e.data && e.data.linkMapcompId)
                for (var r = 0; r < t.length; r++) {
                    var a = t[r];
                    if (a.comp.id == e.data.linkMapcompId) return a
                }
            return null
        }

        function n(e, t) {
            return a(e, t) || e
        }

        function i(e) {
            switch (e) {
                case "draw":
                    return "linkedMasterDraw";
                default:
                    return "linkedMasterLabel"
            }
        }
        var o = function(e, t) {
                var r = s(t);
                return Math.max(r.min, Math.min(r.max, e))
            },
            s = function(e, t) {
                var r = u(e, t || baseControllerScope().mapcompWrappers);
                return getZoomLevelBordersFromMapcompWrapper(r)
            },
            l = function(e, t) {
                return extendObj(getItemById([{
                    id: -1,
                    description: "preview active"
                }, {
                    id: 0,
                    description: "preview"
                }, {
                    id: 1,
                    description: "finalization active"
                }, {
                    id: 2,
                    description: "finalized"
                }, {
                    id: 3,
                    description: "error"
                }], e), t)
            },
            p = function(t, e) {
                return 0 < e.filter(function(e) {
                    return t.comp && e.comp && e.comp.id === t.comp.id
                }).length
            },
            c = function(e, t) {
                return r(u(e, t), t)
            },
            r = function(e, t) {
                var r = [],
                    a = 0,
                    o = function(e) {
                        a < 100 && (a++, p(e, r) || r.push(e), m(e, t).forEach(function(e) {
                            o(e)
                        }))
                    };
                return o(e), r
            },
            u = function(e, t) {
                for (var r, a = e, o = 0; a != r && o < 100;) o++, a = n(r = a, t);
                return a
            },
            m = function(e, t) {
                for (var r = [], a = 0; a < t.length; a++) {
                    var o = t[a];
                    o.data.linkMapcompId == e.comp.id && r.push(o)
                }
                return r
            };
        return {
            polygonFromViewPoints: function(r) {
                var e = ["TL", "TR", "BR", "BL", "TL"].map(function(e) {
                    var t = r[e];
                    return XYToLonLat(t[0], t[1], gl.globalMapSizeZoom, !1)
                });
                return turf.polygon([e])
            },
            isMapcompWrapper: function(e) {
                return e && e.comp && e.comp.id
            },
            mapcompWrapperFactory: function(e, t, r, a, o) {
                return e = e ? extendObj({
                    name: gl.mapcompDefaultName,
                    width: t.width || preferences.defaultMapcompWidth,
                    height: t.height || preferences.defaultMapcompHeight,
                    duration: t.duration || preferences.defaultMapcompDuration,
                    frameRate: t.frameRate || preferences.defaultMapcompFrameRate,
                    pixelAspect: t.pixelAspect || 1
                }, e) : {
                    name: gl.mapcompDefaultName,
                    width: t.width || preferences.defaultMapcompWidth,
                    height: t.height || preferences.defaultMapcompHeight,
                    duration: t.duration || preferences.defaultMapcompDuration,
                    frameRate: t.frameRate || preferences.defaultMapcompFrameRate,
                    pixelAspect: t.pixelAspect || 1
                }, r = r || {}, mapStyler.isStyleInterfaceValidForVersion(a) || (a = getDefaultStyleInterface()), {
                    comp: e,
                    view: {
                        latitude: 0,
                        longitude: 0,
                        zoom: 0,
                        bearing: 0,
                        pitch: 0
                    },
                    containingComp: t,
                    data: extendObj({
                        syncGeo: !0,
                        syncZoom: !0,
                        minZoom: a && getMinZoomFromStyleInterface(a) || 0,
                        maxZoom: a && getMaxZoomFromStyleInterface(a) || gl.globalMaxZoom,
                        syncRotation: !0,
                        linkMapcompId: null,
                        mapcompLabels: "none" != mapcompLabelApi.get((o || defaultMapcompLabelInterfaces[0]).dataApi).id,
                        mapcompLabelInterface: o || defaultMapcompLabelInterfaces[0],
                        providerAttributionAlignment: "bottom left",
                        providerAttributionFontSize: .02,
                        providerAttributionSafeX: .036,
                        providerAttributionSafeY: .036,
                        providerAttributionMaxLogoHeight: .036,
                        labelDensity: 2,
                        mapcompLabelSize: 1,
                        labelBlendDur: .3,
                        labelMotionBlur: !1,
                        mapcompLabelsSaveFrameBuffer: preferences.mapcompLabelsSaveFrameBuffer,
                        mapcompLabelsBlendoutDurationThrashhold: preferences.mapcompLabelsBlendoutDurationThrashhold,
                        mapcompLabelsLabelBuffer: preferences.mapcompLabelsLabelBuffer,
                        mapcompLabelsSampleRateDur: preferences.mapcompLabelsSampleRateDur,
                        imagery: !0,
                        imgQuality: 80,
                        imgBlendDur: .3,
                        imgMotionBlur: !1,
                        language: preferences.defaultLanguage,
                        linkedMasterLabel: !1,
                        linkedMasterDraw: !1,
                        locked: !1
                    }, r || {}),
                    styleInterface: a,
                    styleInterfaceId: a && a.id || void 0,
                    status: l(0)
                }
            },
            getPreviewDataUrl: function(e, t) {
                return mapboxGlTileRenderer.renderMapcompViewToDataUrl(e, t)
            },
            setMapcompViewFromUiMap: function(e, t) {
                var r = {
                    latitude: t.getCenter().lat || 0,
                    longitude: t.getCenter().lng || 0,
                    zoom: o(t.getZoom() + Math.max(zoomDiffByResolution(t.getContainer().offsetWidth, e.comp.width), zoomDiffByResolution(t.getContainer().offsetHeight, e.comp.height)), e),
                    bearing: 360 - t.getBearing() || 0,
                    pitch: t.getPitch() || 0
                };
                e.view = r
            },
            getMapcompStatus: l,
            setMapcompStatus: function(e, t, r) {
                return e.status = l(t, r), e
            },
            getLinkRefMapcomp: a,
            getLinkedMapcomps: m,
            applyStyleInterface: function(e, t) {
                mapStyler.isStyleInterfaceValidForVersion(t) && (e.styleInterface = t, e.styleInterfaceId = t.id, e.data.minZoom = getMinZoomFromStyleInterface(t) || 0, e.data.maxZoom = getMaxZoomFromStyleInterface(t) || gl.globalMaxZoom)
            },
            getZlDiffFromQuality: function(e) {
                return transformLinear(e.data.imgQuality, 10, 100, -3, 0)
            },
            setRefLinkMapcomp: function(e, t) {
                e.data.linkMapcompId = t && t.comp.id || null
            },
            getRefLinkMapcompOrSelf: n,
            getChildRelatedLinkedMapcomps: r,
            getAllRelatedLinkedMapcomps: c,
            isMapcompLinkRelated: function(e, t, r) {
                if (e == t) return !1;
                if (!e || !t) return !1;
                var a = c(e, r);
                return p(t, a)
            },
            getFirstInstanceRefLinkMapcompOrSelf: u,
            removeStyleInterfaceTileFiles: function(t) {
                return Promise.all(getDirFiles(getTilesPath(), !0).filter(function(e) {
                    return -1 < e.substring(e.lastIndexOf(path.sep), e.length).indexOf(t)
                }).map(function(r) {
                    return new Promise(function(t, e) {
                        rimraf(r, function(e) {
                            t(e ? {
                                error: e,
                                file: r
                            } : {
                                file: r
                            })
                        })
                    })
                }))
            },
            getMapcompsInComp: function(t, e) {
                return e.filter(function(e) {
                    return e.containingComp.id == t.id
                })
            },
            applyMapcompLabelInterface: function(e, t, r) {
                !r && preferences.keepLabelInterfaceDataApiOnChange && (t.dataApi = e.data.mapcompLabelInterface.dataApi), e.data.mapcompLabelInterface = t
            },
            refreshMapcompLabelInterfaceId: function(e) {
                e.id = e.id.split("-")[0] + "-" + getUniqueIdStr()
            },
            setMapcompWrapperViewFromMainUiMap: function(e) {
                e.view.latitude = mainUiMap.getCenter().lat, e.view.longitude = mainUiMap.getCenter().lng, e.view.zoom = o(mapcompNavControllerScope().zoomVal1 + mapcompNavControllerScope().zoomVal2, e), e.view.bearing = 360 - mainUiMap.getBearing(), e.view.pitch = mainUiMap.getPitch()
            },
            clipZoom: o,
            getMapcompLabelThumbnailHtmlStr: function(e, t, r, a) {
                if (e) {
                    function o(e) {
                        return "rgb(" + String(e.r) + "," + String(e.g) + "," + String(e.b) + ")"
                    }
                    var n = "",
                        i = (e.colors || []).map(function(e) {
                            return o(e.color)
                        }),
                        s = "none" != mapcompLabelApi.get(e.dataApi).id ? "A" : "-",
                        l = .66 * t * .7;
                    if (e.fontStyleHint) var p = e.fontStyleHint.applyShadow ? "text-shadow: 1px 1px 4px " + o(e.fontStyleHint.shadowColor) + ";" : "",
                        n = e.fontStyleHint.applyStroke ? '<div class="posrel"><div class="flexfixed" style="-webkit-text-fill-color: ' + o(e.fontStyleHint.fillColor) + ";-webkit-text-stroke: " + String(parseInt(l / e.fontStyleHint.fontSize * e.fontStyleHint.strokeWidth)) + "px " + o(e.fontStyleHint.strokeColor) + ";" + p + '"><b>' + s + '</b></div><div class="flexfixed overlay" style="-webkit-text-fill-color: ' + o(e.fontStyleHint.fillColor) + ';"><b>' + s + "</b></div></div>" : '<div class="flexfixed" style="color: ' + o(e.fontStyleHint.fillColor) + ";" + p + '"><b>' + s + "</b></div>";
                    else switch (e.creationIndex) {
                        case 1:
                            1 < i.length && (n = '<div class="flexfixed" style="color: ' + i[0] + ";text-shadow: 1px 1px 4px " + i[1] + ';"><b>' + s + "</b></div>");
                            break;
                        default:
                            1 < i.length && (n = '<div class="flexfixed" style="-webkit-text-fill-color: ' + i[0] + ";-webkit-text-stroke: 1px " + i[1] + ';"><b>' + s + "</b></div>")
                    }
                    var c = "";
                    r && (c = '<div class="flexcontainer flexplus1">', i.forEach(function(e) {
                        c = c + '<div class="flexplus1" style="background-color: ' + e + ';"></div>'
                    }), c += "</div>");
                    var u = (e.usedFonts || []).concat(["Verdana", "Tahoma"]).join(", ");
                    return '<div class="' + (a ? "overlay" : "opactitybg") + ' flexcontainervertical" style="text-align: center;vertical-align: middle;line-height:' + t * (r ? .66 : 1) + "px;font-size:" + String(l) + "px;font-weight:bold;font-family: " + u + ";overflow:hidden;width:" + t + "px;height:" + t + 'px;">' + n + c + "</div>"
                }
                return ""
            },
            getMapcompColors: function(r) {
                return r ? new Promise(function(t, e) {
                    new Promise(function(t, e) {
                        mapboxGlTileRenderer.getStyleInterfaceImageColors(r.styleInterface, r).then(function(e) {
                            t(e.concat(r.data.mapcompLabelInterface.colors.map(function(e, t) {
                                return {
                                    color: e.color,
                                    name: "Label color " + (t + 1)
                                }
                            })))
                        })
                    }).then(t).catch(function(e) {
                        t([])
                    })
                }) : Promise.resolve([])
            },
            isControllerMapcomp: function(e) {
                return !(e.data.imagery || e.data.mapcompLabels)
            },
            getMapcompViewFeature: function(a) {
                if (a.viewPoints) {
                    var o = [],
                        n = 0,
                        i = 0;
                    ["TL", "TR", "BR", "BL"].forEach(function(e, t) {
                        var r = a.viewPoints[e];
                        0 == t ? n = normalizeX(r[0], gl.globalMapSize).offset : i = normalizeX(r[0], gl.globalMapSize).offset - n, r[0] = denormalizeX(normalizeX(r[0], gl.globalMapSize).x, gl.globalMapSize, i), o.push(r)
                    }), o.push(o[0]);
                    try {
                        return turf.multiLineString([o, [o[0], o[2]],
                            [o[1], o[3]]
                        ])
                    } catch (e) {
                        return glLogger.log("turf.multiLineString", e), null
                    }
                }
            },
            isAnyMapcompLinked: function(e) {
                for (var t = 0; t < e.length; t++) {
                    var r = e[t];
                    if (r.comp.id && a(r, e)) return !0
                }
                return !1
            },
            updateLinkMaster: function(e, t, r, a) {
                var o = i(e),
                    n = t.data[o];
                a(t), n && c(t, r).forEach(function(e) {
                    e.comp.id != t.comp.id && 1 == e.data[o] && (e.data[o] = !1, a(e))
                })
            },
            getlinkedMaster: function(e, t, r) {
                var a = i(e),
                    o = c(t, r).filter(function(e) {
                        return e && e.data && 1 == e.data[a]
                    });
                return o.length ? (1 < o.length && o.forEach(function(e, t) {
                    0 < t && (e.data[a] = !1, hostInterfaceAE.updateMapPivot(e))
                }), o[0]) : t
            },
            getImageryBounds: function(e) {
                var t, r, a, o, n = e && e.styleInterface,
                    i = mapStyler.getMapboxStyleFromStyleInterface(n);
                if (i && i.sources instanceof Object)
                    for (var s in i.sources) {
                        i.sources.hasOwnProperty(s) && (r = i.sources[s].bounds || getFullBounds(), a = t || r, o = r, t = [Math.min(a[0], o[0]), Math.min(a[1], o[1]), Math.max(a[2], o[2]), Math.max(a[3], o[3])])
                    }
                return t || getFullBounds()
            }
        }
    }();

function replaceAll(e, t, r) {
    return e && e.replace ? e.replace(new RegExp(escapeRegExp(t), "g"), r) : e
}

function getRandomInt(e) {
    return Math.floor(Math.random() * Math.floor(e))
}

function bezier4(e, t, r, a, o) {
    for (var n = [], i = 0; i < t.length; i++) n.push(Math.pow(1 - e, 3) * t[i] + 3 * Math.pow(1 - e, 2) * e * r[i] + 3 * (1 - e) * Math.pow(e, 2) * a[i] + Math.pow(e, 3) * o[i]);
    return n
}

function addVector(e, r) {
    return e.map(function(e, t) {
        return e + r[t]
    })
}

function subtractVector(e, r) {
    return e.map(function(e, t) {
        return e - r[t]
    })
}

function multVector(e, r) {
    return e.map(function(e, t) {
        return e * r
    })
}

function isFunction(e) {
    return !!(e && e.constructor && e.call && e.apply)
}

function medianFromAry(e) {
    var t = Math.floor(e.length / 2),
        r = e.sort(function(e, t) {
            return e - t
        });
    return e.length % 2 != 0 ? r[t] : (r[t - 1] + r[t]) / 2
}
var zoomDiffByResolution = function(e, t) {
    return Math.log(t) / Math.log(2) - Math.log(e) / Math.log(2)
};

function escapeRegExp(e) {
    return e ? e.replace(/([.*+?^=!:${}()|\[\]\/\\])/g, "\\$1") : null
}

function typeCsvRows(e) {
    return e.map(function(e) {
        return e.map(function(e) {
            return typeCsvColStr(e)
        })
    })
}

function typeCsvColStr(e) {
    if ("string" != typeof e) return e;
    if (isNaN(e) || e !== String(Number(e))) {
        if (isNaN(e.replace(",", ".")) || e.replace(",", ".") !== String(Number(e.replace(",", ".")))) {
            if ("TRUE" === String(e).toUpperCase()) return !0;
            if ("FALSE" === String(e).toUpperCase()) return !1;
            if (0 !== e.indexOf('"[') && 0 !== e.indexOf("'[") && 0 !== e.indexOf("[") && 0 !== e.indexOf('"{') && 0 !== e.indexOf("'{") && 0 !== e.indexOf("{")) return e;
            var t = e;
            try {
                t = JSON.parse(e)
            } catch (e) {}
            return t
        }
        return Number(e.replace(",", "."))
    }
    return Number(e)
}

function objPropCount(e) {
    var t = 0;
    for (var r in e) e.hasOwnProperty(r) && t++;
    return t
}

function getPropNames(e) {
    var t = [];
    for (var r in e) e.hasOwnProperty(r) && t.push(r);
    return t
}

function isAscendingOrDescending(e) {
    var t = getMinMaxVals(e);
    return t.max !== t.min && (isAscending(t.vals) || isDescending(t.vals))
}

function isAscending(e) {
    for (var t = !0, r = -1 / 0, a = 0; t && a < e.length;) {
        if (e[a] < r) {
            t = !1;
            break
        }
        r = e[a], a++
    }
    return t
}

function isDescending(e) {
    for (var t = !0, r = -1 / 0, a = 0; t && a < e.length;) {
        if (e[a] > r) {
            t = !1;
            break
        }
        r = e[a], a++
    }
    return t
}

function isChanging(e) {
    var t = getMinMaxVals(e);
    return t.min !== t.max
}

function getMinMaxVals(e) {
    var r = -1 / 0,
        a = 1 / 0;
    return {
        vals: e.map(function(e) {
            var t = parseFloat(e) || 0;
            return r = Math.max(r, t), a = Math.min(a, t), t
        }),
        min: a,
        max: r
    }
}

function distance(e, t, r, a, o) {
    if (e == r && t == a) return 0;
    var n = Math.PI * e / 180,
        i = Math.PI * r / 180,
        s = t - a,
        l = Math.PI * s / 180,
        p = Math.sin(n) * Math.sin(i) + Math.cos(n) * Math.cos(i) * Math.cos(l);
    return 1 < p && (p = 1), p = 60 * (p = 180 * (p = Math.acos(p)) / Math.PI) * 1.1515, "K" == o && (p *= 1.609344), "N" == o && (p *= .8684), p
}

function distanceMercator(e, t, r, a) {
    var o = [LonToPixelX(t, gl.globalMapSize), LatToPixelY(e, gl.globalMapSize)],
        n = [LonToPixelX(a, gl.globalMapSize), LatToPixelY(r, gl.globalMapSize)];
    return Math.sqrt(Math.pow(n[0] - o[0], 2) + Math.pow(n[1] - o[1], 2))
}

function stringifyCsvRows(e, t) {
    return t = t || ",", e.map(function(e) {
        return e.map(function(e) {
            return "string" == typeof e ? -1 < e.indexOf(t) ? JSON.stringify(e) : e : "number" == typeof e ? String(e) : "boolean" == typeof e ? e ? "true" : "false" : JSON.stringify(e)
        }).join(t)
    }).join("\n")
}

function compatiblePropName(e) {
    e = replaceAll(e = e || "", " ", "_");
    return isNaN(e.substr(0, 1)) || (e = "_" + e), e
}

function sequenceObjFromCsv(a) {
    a[0] = a[0].map(compatiblePropName);
    var o = {};
    return a[0].forEach(function(e, t) {
        o[e] = [];
        for (var r = 1; r < a.length; r++) o[e].push(a[r][t])
    }), o
}

function autoDelimiter(e) {
    var t = e.split("\r\n"),
        r = [",", ";", "\t"].map(function(e) {
            return {
                delimiter: e,
                length: t[0].split(e).length,
                sameLength: t[0].split(e).length === t[t.length - 1].split(e).length
            }
        }).filter(function(e) {
            return e.sameLength && 1 < e.length
        })[0];
    return r && r.delimiter
}

function parseCsvStr(e, t) {
    e = e.replace(/\r\r\n/g, "\n"), t = t || autoDelimiter(e) || ",";
    for (var r = [], a = !1, o = 0, n = 0, i = 0; i < e.length; i++) {
        var s = e[i],
            l = e[i + 1];
        r[o] = r[o] || [], r[o][n] = r[o][n] || "", '"' == s && a && '"' == l ? (r[o][n] += s, ++i) : '"' != s ? s != t || a ? "\r" != s || "\n" != l || a ? ("\n" != s || a) && ("\n" != s || a) && ("\r" != s || a) ? r[o][n] += s : (++o, n = 0) : (++o, n = 0, ++i) : ++n : a = !a
    }
    return typeCsvRows(r)
}
var compareVersionStr = function(e, t) {
        for (var r, a = /(\.0+)+$/, o = e.replace(a, "").split("."), n = t.replace(a, "").split("."), i = Math.min(o.length, n.length), s = 0; s < i; s++)
            if (r = parseInt(o[s], 10) - parseInt(n[s], 10)) return r;
        return o.length - n.length
    },
    multiSplit = function(e, t) {
        var r = [e];
        for ("string" == typeof t && (t = [t]); 0 < t.length;) {
            for (var a = 0; a < r.length; a++) var o = r[a] && r[a].split(t[0]) || [],
                r = r.slice(0, a).concat(o).concat(r.slice(a + 1));
            t.shift()
        }
        return r
    },
    parseCoordinateStr = function(e) {
        return (e = e.replace(/Â°/g, "")).match(/^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/) ? e.split(",").map(function(e) {
            return parseFloat(e.trim())
        }) : null
    },
    transformLinear = function(e, t, r, a, o) {
        if (a == o) return a;
        var n = (o - a) / (r - t);
        return n * e + (-1 * n * t + a)
    },
    transformLinearClip = function(e, t, r, a, o) {
        return clip(transformLinear(e, t, r, a, o), a, o)
    },
    replaceStrBetween = function(e, t, r, a) {
        var o = e.indexOf(t);
        if (-1 < o) {
            var n = e.substring(0, o),
                i = e.substring(o, e.length),
                s = i.indexOf(r);
            if (-1 < s) return n + t + a + i.substring(s, e.length)
        }
        return e
    },
    getStrBetween = function(e, t, r) {
        var a = e.indexOf(t);
        if (-1 < a) {
            var o = e.substring(a + t.length, e.length),
                n = o.indexOf(r);
            if (-1 < n) return o.substring(0, n)
        }
        return null
    },
    isAryItemsUnique = function(e) {
        var t = [];
        return e.forEach(function(e) {
            t.indexOf(e) < 0 && t.push(e)
        }), e.length == t.length
    },
    zeroPad = function(e, t) {
        for (var r = Math.abs(e).toString(); r.length < t;) r = "0" + r;
        return e < 0 ? "-" + r : r
    },
    getUniqueName = function(e, r, a, t) {
        r = String(r), t || (r = escapeQuotesAndSlashes(r = replaceAll(r, ";", "_")));
        var o = r,
            n = r.substring(r.lastIndexOf(" "), r.length),
            i = parseInt(n),
            s = isNaN(i) ? 0 : n.length - 1,
            l = isNaN(i) ? r : r.substring(0, r.lastIndexOf(" ")),
            p = isNaN(i) ? 0 : i,
            c = p,
            u = !1,
            m = -1;
        for (e.forEach(function(e, t) {
                e == r && (m = t)
            }); !u;) u = !0, p < c && (o = l + " " + (s ? zeroPad(c, s) : String(c))), e.forEach(function(e, t) {
            e != o || t == m && !a || (u = !1)
        }), c++;
        return o
    };

function escapeQuotesAndSlashes(e) {
    return e.replace(/["|\\]/g, "\\$&")
}
var quadkey = {
        fromXYZ: function(e, t, r) {
            for (var a = "", o = r; 0 < o; o--) {
                var n = 0,
                    i = 1 << o - 1;
                0 != (e & i) && (n += 1), 0 != (t & i) && (n += 2), a += n
            }
            return a
        },
        toXYZ: function(e) {
            if (e.length < 1) return [0, 0, 0];
            for (var t = 0, r = 0, a = e.length, o = a; 0 < o; o--) {
                var n = 1 << o - 1;
                switch (e[a - o]) {
                    case "0":
                        break;
                    case "1":
                        t |= n;
                        break;
                    case "2":
                        r |= n;
                        break;
                    case "3":
                        t |= n, r |= n;
                        break;
                    default:
                        return null
                }
            }
            return [t, r, a]
        }
    },
    clip = function(e, t, r) {
        var a;
        return r < t && (a = t, t = r, r = a), Math.min(Math.max(e, t), r)
    },
    XYToLonLat = function(e, t, r, a) {
        var o, n, i, s, l = Math.pow(2, r);
        a && (o = e, n = r, i = Math.pow(2, n), s = Math.floor(o / i), e = o - s * i);
        e = e / l - .5, t = .5 - clip(t, 0, l) / l;
        return [360 * e, 90 - 360 * Math.atan(Math.exp(2 * -t * Math.PI)) / Math.PI]
    },
    XYMapsizeToLonLat = function(e, t, r, a) {
        var o, n, i;
        a && (o = e, n = r, i = Math.floor(o / n), e = o - i * n);
        e = e / r - .5, t = .5 - clip(t, 0, r) / r;
        return [360 * e, 90 - 360 * Math.atan(Math.exp(2 * -t * Math.PI)) / Math.PI]
    },
    LatToPixelY = function(e, t) {
        e = clip(e, -85.05112878, 85.05112878);
        var r = Math.sin(e * Math.PI / 180),
            a = (.5 - Math.log((1 + r) / (1 - r)) / (4 * Math.PI)) * t;
        return a = clip(a, 0, t - 1)
    },
    LonToPixelX = function(e, t) {
        return (e + 180) / 360 * t
    },
    LonLatZoomToPixelXY = function(e, t, r) {
        var a = Math.pow(2, r);
        return [LonToPixelX(e, a), LatToPixelY(t, a)]
    },
    LonLatMapSizeToPixelXY = function(e, t, r) {
        return [LonToPixelX(e, r), LatToPixelY(t, r)]
    },
    projectCoordinate = function(e) {
        return LonLatMapSizeToPixelXY(e[0], e[1], gl.globalMapSize)
    },
    unprojectCoordinate = function(e, t) {
        return XYMapsizeToLonLat(e[0], e[1], gl.globalMapSize, t)
    },
    isViewSimilar = function(e, t) {
        return !(.5 <= Math.abs(e.zoom - t.zoom)) && (!(45 < Math.abs(getNearestDegree(e.bearing, 360) - getNearestDegree(t.bearing, 360))) && (!(30 < Math.abs(getNearestDegree(e.pitch, 360) - getNearestDegree(t.pitch, 360))) && (!(1 < Math.abs(LonToPixelX(e.longitude, Math.pow(2, e.zoom)) - LonToPixelX(t.longitude, Math.pow(2, e.zoom)))) && !(1 < Math.abs(LatToPixelY(e.latitude, Math.pow(2, e.zoom)) - LatToPixelY(t.latitude, Math.pow(2, e.zoom)))))))
    },
    getMinZoomFromStyleInterface = function(e) {
        if (e && void 0 !== e.minZoom) return e.minZoom;
        if ("cep" === gl.engine && mapboxGlTileRenderer.isStyleInterfacePureRaster(e)) {
            var t = mapboxGlTileRenderer.getTileSpecsFromPureRasterStyleInterface(e),
                r = zoomDiffByResolution(t.tileSize, gl.globalInterpolationTileSize),
                a = t.minzoom && t.minzoom - r || 0;
            return Math.max(0, a)
        }
        if (e && "raster" == e.type && e.indexedRasterInterfaces && e.indexedRasterInterfaces.length) {
            a = 1 / 0;
            return e.indexedRasterInterfaces.forEach(function(e) {
                var t = zoomDiffByResolution(e.tileSize, gl.globalInterpolationTileSize);
                a = Math.min(a, e.minzoom && e.minzoom - t || 0)
            }), Math.max(0, a)
        }
        return 0
    },
    getMaxZoomFromStyleInterface = function(e) {
        if (e && void 0 !== e.maxZoom) return e.maxZoom;
        if ("cep" === gl.engine && mapboxGlTileRenderer.isStyleInterfacePureRaster(e)) {
            var t = mapboxGlTileRenderer.getTileSpecsFromPureRasterStyleInterface(e),
                r = zoomDiffByResolution(t.tileSize, gl.globalInterpolationTileSize),
                a = t.maxzoom && t.maxzoom - r || gl.globalMaxZoom;
            return Math.min(gl.globalMaxZoom, a)
        }
        if (e && "raster" == e.type && e.indexedRasterInterfaces && e.indexedRasterInterfaces.length) {
            a = -1 / 0;
            return e.indexedRasterInterfaces.forEach(function(e) {
                var t = zoomDiffByResolution(e.tileSize, gl.globalInterpolationTileSize);
                a = Math.max(a, e.maxzoom && e.maxzoom - t || gl.globalMaxZoom)
            }), Math.min(gl.globalMaxZoom, a)
        }
        return gl.globalMaxZoom
    },
    getZoomLevelBordersFromMapcompWrapper = function(e) {
        return {
            min: e && e.data && e.data.minZoom || 0,
            max: e && e.data && e.data.maxZoom || gl.globalMaxZoom
        }
    },
    getZoomLevelBordersFromMapcompWrapperAndStyleInterface = function(e) {
        var t = getZoomLevelBordersFromMapcompWrapper(e);
        return {
            min: Math.max(e && getMinZoomFromStyleInterface(e.styleInterface), t.min),
            max: Math.min(e && getMaxZoomFromStyleInterface(e.styleInterface), t.max)
        }
    },
    clipZoomForMapcompWrapper = function(e, t) {
        var r = getZoomLevelBordersFromMapcompWrapper(t);
        return Math.max(r.min, Math.min(r.max, e))
    },
    clipZoomForMapcompWrapperAndStyleInterface = function(e, t) {
        var r = getZoomLevelBordersFromMapcompWrapperAndStyleInterface(t);
        return Math.max(r.min, Math.min(r.max, e))
    },
    clipOnlyToMaxZoomForMapcompWrapperAndStyleInterface = function(e, t) {
        var r = getZoomLevelBordersFromMapcompWrapperAndStyleInterface(t);
        return Math.min(r.max, e)
    },
    getTileSourceIdStr = function(e, t) {
        return String(t) + "_" + String(e.size) + "_" + String(e.zNormalized) + "_" + String(e.quad)
    },
    splitAryToPackages = function(e, t) {
        for (var r = [], a = 0; a <= Math.floor(e.length / t); a++) {
            var o = a * t,
                n = Math.min(o + t, e.length),
                i = e.slice(o, n);
            0 < i.length && r.push(i)
        }
        return r
    },
    hasSameId = function(e, t) {
        return e.id == t.id
    },
    isObjInAryById = function(e, t) {
        for (var r = 0; r < t.length; r++)
            if (hasSameId(e, t[r])) return !0;
        return !1
    },
    getItemById = function(e, t, r) {
        r = r || "id";
        for (var a = 0; a < e.length; a++)
            if (e[a][r] == t) return e[a]
    },
    getPropWithFallback = function(e, t, r, a) {
        return void 0 !== t[e] ? t[e] : void 0 !== r[e] ? r[e] : a
    };

function intersectRect(e, t) {
    return !(t.left > e.right || t.right < e.left || t.top < e.bottom || t.bottom > e.top)
}

function aInsideRectB(e, t) {
    return e.left > t.left && e.top < t.top && e.right < t.right && e.bottom > t.bottom
}

function aInsideOrEqualRectB(e, t) {
    return e.left >= t.left && e.top <= t.top && e.right <= t.right && e.bottom >= t.bottom
}
var normalizeX = function(e, t) {
        var r = Math.floor(e / t);
        return {
            x: e - r * t,
            offset: r
        }
    },
    normalizeLon = function(e) {
        return normalizeX(e + 180, 360).x - 180
    },
    denormalizeX = function(e, t, r) {
        return r * t + e
    },
    getNearestDegree = function(e, t) {
        var r = normalizeX(e, 360),
            a = normalizeX(t, 360),
            o = a.offset;
        return a.x - r.x < -180 ? o-- : 180 < a.x - r.x && o++, denormalizeX(r.x, 360, o)
    },
    getNearestLon = function(e, t) {
        return getNearestDegree(e + 180, t + 180) - 180
    },
    fitIntoFrame = function(e, t) {
        return e[0] / t[0] > e[1] / t[1] ? [t[0], e[1] * t[0] / e[0]] : [e[0] * t[1] / e[1], t[1]]
    },
    getViewFromBbox = function(e, t, r, a) {
        e = normalizeGeoJSONBBox(e);
        var o = LonLatMapSizeToPixelXY(e[0], e[1], gl.globalInterpolationTileSize),
            n = LonLatMapSizeToPixelXY(e[2], e[3], gl.globalInterpolationTileSize);
        a = a || 0;
        var i = Math.max(Math.abs(Math.sin(.0174533 * a) * r), Math.abs(Math.cos(.0174533 * a) * t)),
            s = Math.max(Math.abs(Math.cos(.0174533 * a) * r), Math.abs(Math.sin(.0174533 * a) * t)),
            l = zoomDiffByResolution(Math.abs(n[0] - o[0]), .8 * i),
            p = zoomDiffByResolution(Math.abs(n[1] - o[1]), .8 * s),
            c = Math.min(l, p),
            u = convertBBox.geoJSONtoCenter(e);
        return {
            latitude: u[1],
            longitude: u[0],
            zoom: c
        }
    },
    tilecalculation = function() {
        function f(e, t, r, a, o) {
            var n = r;
            (a = a || gl.globalInterpolationTileSize) != gl.globalInterpolationTileSize && (n = r - h(a, gl.globalInterpolationTileSize));
            var i = d(e, r);
            return {
                x: e,
                y: t,
                z: r,
                zNormalized: n,
                size: a,
                quad: o || quadkey.fromXYZ(i.x, t, r),
                offset: i.offset
            }
        }

        function s(e) {
            return String(e.size) + "_" + String(e.zNormalized) + "_" + String(e.quad) + "_" + String(e.offset)
        }

        function l(e) {
            var t = e.split("_");
            if (t.length < 4) return null;
            var r = parseInt(t[0]),
                a = (parseInt(t[1]), t[2]),
                o = parseInt(t[3]),
                n = quadkey.toXYZ(a);
            return n[0] = g(n[0], n[2], o), f(n[0], n[1], n[2], r, a)
        }

        function p(e) {
            var t, r = e.size,
                a = (e.zNormalized, (t = e.quad).substring(0, Math.max(1, t.length - 1))),
                o = e.offset,
                n = quadkey.toXYZ(a);
            return n[0] = g(n[0], n[2], o), f(n[0], n[1], n[2], r, a)
        }

        function c(e) {
            var t, r = e.size,
                a = (e.zNormalized, e.offset);
            return [(t = e.quad) + "0", t + "1", t + "2", t + "3"].map(function(e) {
                var t = quadkey.toXYZ(e);
                return t[0] = g(t[0], t[2], a), f(t[0], t[1], t[2], r, e)
            })
        }

        function u(e, t) {
            return s(e) == s(t)
        }

        function n(e, t) {
            return e.quad === t.quad
        }

        function r(e, t, r) {
            return e.filter(function(e) {
                return ! function(e, t, r) {
                    var a;
                    a = r ? n : u;
                    for (var o = 0; o < t.length; o++)
                        if (a(e, t[o])) return !0;
                    return !1
                }(e, t, r)
            })
        }

        function m(e, t) {
            for (var r = e[0], a = e[1], o = !1, n = 0, i = t.length - 1; n < t.length; i = n++) {
                var s = t[n][0],
                    l = t[n][1],
                    p = t[i][0],
                    c = t[i][1];
                a < l != a < c && r < (p - s) * (a - l) / (c - l) + s && (o = !o)
            }
            return o
        }

        function a(e) {
            var t = quadkey.toXYZ(e.quad),
                r = XYToLonLat(t[0], t[1], t[2], !0),
                a = XYToLonLat(t[0] + 1, t[1] + 1, t[2], !0);
            return -180 == a[0] && (a[0] = 180), [r[0], a[1], a[0], r[1]]
        }

        function i(e) {
            var r = [1 / 0, 1 / 0, -1 / 0, -1 / 0];
            return e.forEach(function(e) {
                var t = a(e);
                r = [Math.min(t[0], r[0]), Math.min(t[1], r[1]), Math.max(t[2], r[2]), Math.max(t[3], r[3])]
            }), r
        }

        function o(e, t) {
            e = normalizeGeoJSONBBox(e);
            var r = XYToLonLat(t.x + 1, t.y + 1, t.z, !0),
                a = XYToLonLat(t.x, t.y, t.z, !0);
            return !(r[0] < e[0] || a[0] > e[2] || a[1] < e[1] || r[1] > e[3])
        }
        var d = function(e, t) {
                var r = Math.pow(2, t),
                    a = Math.floor(e / r);
                return {
                    x: e - a * r,
                    offset: a
                }
            },
            g = function(e, t, r) {
                return r * Math.pow(2, t) + e
            },
            h = function(e, t) {
                return Math.log(t) / Math.log(2) - Math.log(e) / Math.log(2)
            },
            y = function(e, t) {
                return Math.pow(e.size, 2) / Math.pow(t, 2)
            },
            S = function(i, s, t) {
                t && t != gl.globalInterpolationTileSize && (s -= h(gl.globalInterpolationTileSize, t));

                function e(e) {
                    for (var t = !0, r = 0; r < a.length; r++)
                        if (a[r][0] === e[0] && a[r][1] === e[1]) {
                            t = !1;
                            break
                        } return t
                }
                var a = [],
                    l = {};
                ["TL", "TR", "BR", "BL"].forEach(function(e) {
                    var t, r, a, o, n;
                    l[e] = (t = i[e], r = s, a = !1, o = Math.pow(2, r) / gl.globalMapSize, n = [t[0] * o, t[1] * o], a ? [Math.floor(n[0]), Math.floor(n[1])] : [n[0], n[1]])
                });
                for (var r = Math.max(l.TL[0], Math.max(l.TR[0], Math.max(l.BL[0], l.BR[0]))), o = Math.min(l.TL[0], Math.min(l.TR[0], Math.min(l.BL[0], l.BR[0]))), n = Math.max(l.TL[1], Math.max(l.TR[1], Math.max(l.BL[1], l.BR[1]))), p = Math.min(l.TL[1], Math.min(l.TR[1], Math.min(l.BL[1], l.BR[1]))), c = Math.floor(o); c <= Math.ceil(r); c++)
                    for (var u = Math.floor(p); u <= Math.ceil(n); u++) e([c, u]) && (m(l.TL, [
                        [c, u],
                        [c + 1, u],
                        [c + 1, u + 1],
                        [c, u + 1]
                    ]) || m(l.TR, [
                        [c, u],
                        [c + 1, u],
                        [c + 1, u + 1],
                        [c, u + 1]
                    ]) || m(l.BL, [
                        [c, u],
                        [c + 1, u],
                        [c + 1, u + 1],
                        [c, u + 1]
                    ]) || m(l.BR, [
                        [c, u],
                        [c + 1, u],
                        [c + 1, u + 1],
                        [c, u + 1]
                    ]) || m([l.TL[0] + (l.BR[0] - l.TL[0]) / 2, l.TL[1] + (l.BR[1] - l.TL[1]) / 2], [
                        [c, u],
                        [c + 1, u],
                        [c + 1, u + 1],
                        [c, u + 1]
                    ])) && a.push([c, u]), m([c, u], [l.TL, l.TR, l.BR, l.BL]) && (e([c, u]) && a.push([c, u]), e([c - 1, u]) && a.push([c - 1, u]), e([c - 1, u - 1]) && a.push([c - 1, u - 1]), e([c, u - 1]) && a.push([c, u - 1]));
                return a.filter(function(e) {
                    return 0 <= e[1] && e[1] < Math.pow(2, s)
                }).map(function(e) {
                    return f(e[0], e[1], s, t)
                })
            };
        return {
            getTileRequirementByViewPointsAndZoom: function(e, t, r) {
                return S(e, t, r)
            },
            normalizeXToTileExtend: d,
            denormalizeXToTileExtend: g,
            getTileFromIdStr: l,
            getTileIdStr: s,
            getZNormalizedFromTileIdStr: function(e) {
                var t = e.split("_");
                return t.length < 4 ? null : parseInt(t[1])
            },
            getTileAryDiff: r,
            getTileAryDiffQuad: function(e, t) {
                return r(e, t, !0)
            },
            optimizeTileRequirement: function(e, o) {
                o = o || 2;
                var n = 0,
                    i = function(r) {
                        n++;
                        var e = [],
                            a = {};
                        for (var t in r.forEach(function(e) {
                                var t = p(e);
                                t.size = 2 * e.size;
                                var r = s(t);
                                a[r] ? a[r].push(e) : a[r] = [e]
                            }), a) a.hasOwnProperty(t) && 4 == a[t].length && e.push(l(t));
                        return e.forEach(function(e) {
                            e.size = e.size / 2;
                            var t = c(e);
                            e.size = 2 * e.size, t.forEach(function(e) {
                                for (var t = 0; t < r.length; t++) u(r[t], e) && r.splice(t, 1)
                            })
                        }), n < o && (e = i(e)), e.concat(r)
                    };
                return i(e)
            },
            zoomDiffByResolution: h,
            getParentTile: p,
            getParentTileLevel: function(e, t) {
                for (var r = e, a = 1; a <= t; a++) r = p(r);
                return r
            },
            getChildTiles: c,
            getChildTilesLevel: function(e, t) {
                var r = [],
                    a = function(e) {
                        e.forEach(function(e) {
                            e.z < t ? a(c(e)) : r.push(e)
                        })
                    };
                return t > e.z ? (a([e]), r) : [JSON.parse(JSON.stringify(e))]
            },
            isLonLatInView: function(e, t) {
                var r, a, o, n, i = [t.TL[0] + (t.BR[0] - t.TL[0]) / 2, t.TL[1] + (t.BR[1] - t.TL[1]) / 2],
                    s = (r = e, a = d(i[0], gl.globalMapSizeZoom), o = a.offset, n = LonLatMapSizeToPixelXY(r[0], r[1], gl.globalMapSize), a.x - n[0] < -gl.globalMapSize / 2 ? o-- : a.x - n[0] > gl.globalMapSize / 2 && o++, [g(n[0], gl.globalMapSizeZoom, o), n[1]]);
                return m(s, [t.TL, t.TR, t.BR, t.BL])
            },
            splitTileAryToPackagesByPixel: function(e, r) {
                var a = [],
                    o = 0,
                    n = 0;
                return e.forEach(function(e) {
                    var t = y(e, gl.globalInterpolationTileSize);
                    !a[o] || n + t <= r ? (n += t, a[o] ? a[o].push(e) : a[o] = [e]) : (n = t, a[++o] ? a[o].push(e) : a[o] = [e])
                }), a
            },
            getBbox: a,
            getBboxsFromTilesByOffset: function(e) {
                var r = [],
                    a = [];
                e.forEach(function(e) {
                    var t = r.indexOf(e.offset);
                    t < 0 && (r.push(e.offset), t = r.length - 1), a[t] ? a[t].push(e) : a[t] = [e]
                });
                var t, o = a.map(i);
                return o.forEach(function(e) {
                    -180 == e[0] && 180 == e[2] && (t = e)
                }), t ? [t] : o
            },
            getTilesFromBbox: function(e, t, r) {
                r = r || gl.globalInterpolationTileSize;
                for (var a, o = LonLatZoomToPixelXY(e[0], e[3], t), n = LonLatZoomToPixelXY(e[2], e[1], t), i = o[0], s = n[0], l = o[1], p = n[1], c = [], u = Math.floor(i); u <= Math.floor(s); u++)
                    for (var m = Math.floor(l); m <= Math.floor(p); m++) a = f(u, m, t, r), c.filter(function(e) {
                        return e.quad === a.quad
                    }).length || c.push(a);
                return c
            },
            isTileInBbox: o,
            tilesInBbox: function(t, e) {
                return e.filter(function(e) {
                    return o(t, e)
                })
            }
        }
    }(),
    featureHelpers = function() {
        var isFeatureFilterMatching = function(feature, filterStr) {
            if (!feature.properties) return !1;
            var propsExisting = !0,
                dataVariables = filterStr.match(/[^{}]+(?=\})/g);
            dataVariables && dataVariables.forEach(function(e) {
                void 0 !== feature.properties[e] ? filterStr = replaceAll(filterStr, "{" + e + "}", JSON.stringify(feature.properties[e])) : propsExisting = !1
            });
            var returnVal = !1;
            if (propsExisting) try {
                returnVal = eval(filterStr)
            } catch (e) {
                returnVal = !1
            }
            return returnVal
        };
        return {
            isFeatureFilterMatching: isFeatureFilterMatching
        }
    }();

function extendObj(e, t) {
    for (var r in t) r && t.hasOwnProperty(r) && (e[r] = t[r]);
    return e
}

function forEachPropInObj(e, t) {
    if (e instanceof Object) {
        var r = !1;
        for (var a in e)
            if (a && e.hasOwnProperty(a) && t(e[a], a, function() {
                    r = !0
                }), r) break
    }
    return e
}
var handleValOrAry = function(a, r, o) {
    return r instanceof Array && o instanceof Array ? r.map(function(e, t) {
        var r = o[t];
        return r || 0 === r || (r = o[0] || 0), a(e, r)
    }) : r instanceof Array ? r.map(function(e, t) {
        return a(e, o)
    }) : o instanceof Array ? o.map(function(e, t) {
        return a(r, e)
    }) : a(r, o)
};

function updateObj(e, t) {
    for (var r in e) r && e.hasOwnProperty(r) && (e[r] = t[r]);
    return e
}
var capitalizeWords = function(e) {
        return "string" == typeof e ? replaceAll(e, "_", " ").split(" ").map(function(e) {
            return e.substr(0, 1).toUpperCase() + e.substring(1, e.length).toLowerCase()
        }).join(" ") : e || ""
    },
    convertBBox = function() {
        function r(e) {
            return {
                top: e._ne.lat,
                left: e._sw.lng,
                bottom: e._sw.lat,
                right: e._ne.lng
            }
        }
        return {
            OSMtoGeoJSON: function(e) {
                return e ? [e[2], e[0], e[3], e[1]] : [-180, -90, 180, 90]
            },
            geoJSONtoCenter: function(e) {
                var t = normalizeGeoJSONBBox(JSON.parse(JSON.stringify(e))),
                    r = t[0] + (t[2] - t[0]) / 2,
                    a = Math.pow(2, 18),
                    o = LatToPixelY(t[1], a),
                    n = LatToPixelY(t[3], a);
                return [r, XYToLonLat(0, o + (n - o) / 2, 18)[1]]
            },
            xymmToGEOJSON: function(e) {
                return [e.xMin, e.yMin, e.xMax, e.yMax]
            },
            geoJSONtoTLBRObj: function(e) {
                var t = normalizeGeoJSONBBox(JSON.parse(JSON.stringify(e)));
                return {
                    top: t[3],
                    left: t[0],
                    bottom: t[1],
                    right: t[2]
                }
            },
            mapboxToTLBRObj: r,
            mapcompToGeoJSON: function(e, t) {
                var r = LonLatZoomToPixelXY(e.view.longitude, e.view.latitude, e.view.zoom),
                    a = .75 * Math.min(e.comp.width, e.comp.height),
                    o = XYToLonLat(r[0] - a / gl.globalInterpolationTileSize / 2, r[1] - a / gl.globalInterpolationTileSize / 2, e.view.zoom),
                    n = XYToLonLat(r[0] + a / gl.globalInterpolationTileSize / 2, r[1] + a / gl.globalInterpolationTileSize / 2, e.view.zoom);
                return t ? [Math.max(-180, o[0]), Math.max(-90, n[1]), Math.min(180, n[0]), Math.min(90, o[1])] : [o[0], n[1], n[0], o[1]]
            },
            mapboxToGeoJSON: function(e) {
                var t = r(e);
                return [t.left, t.bottom, t.right, t.top]
            }
        }
    }(),
    normalizeGeoJSONBBox = function(e) {
        return e ? e = 4 < e.length ? [parseFloat(e[0]), Math.min(90, Math.max(-90, parseFloat(e[1]))), parseFloat(e[3]), Math.min(90, Math.max(-90, parseFloat(e[4])))] : [parseFloat(e[0]), Math.min(90, Math.max(-90, parseFloat(e[1]))), parseFloat(e[2]), Math.min(90, Math.max(-90, parseFloat(e[3])))] : null
    },
    isHttpLink = function(e) {
        return "string" == typeof e && (0 === e.indexOf("http://") || 0 === e.indexOf("https://"))
    },
    getNameFromUrl = function(e) {
        var t = e.split("/");
        return t[t.length - 1].split("?")[0]
    },
    flattenObject = function(e) {
        var t = {};
        for (var r in e)
            if (e.hasOwnProperty(r))
                if ("object" == typeof e[r]) {
                    var a = flattenObject(e[r]);
                    for (var o in a) a.hasOwnProperty(o) && (t[r + "_" + o] = a[o])
                } else if (e[r] instanceof Array)
            for (o = 0; o < e[r].length; o++) t[r + "_" + o] = flattenObject(e[r][o]);
        else t[r] = e[r];
        return t
    },
    convertPointToPath = function(e) {
        return [
            [e[0] + 1e-6, e[1]], e
        ]
    },
    convertPointToPathPixel = function(e) {
        return [
            [e[0] + .1, e[1]], e
        ]
    },
    getUniqueIdStr = function() {
        return encodeURI(replaceAll(Date.now().toString(36) + (1e5 * (Math.random() + 1)).toString(36).substr(2, 5), ".", "p"))
    },
    drawingOptionHelpers = function() {
        function o(e) {
            return [(e >> 16) / 255, (e >> 8 & 255) / 255, (255 & e) / 255]
        }

        function m(e) {
            var t, r, a = e || 0;
            return "number" == typeof a && (a = {
                r: 255 * (t = o(a))[0],
                g: 255 * t[1],
                b: 255 * t[2],
                a: 1
            }), "string" == typeof a && (a = {
                r: 255 * (t = (r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(a)) ? [parseInt(r[1], 16), parseInt(r[2], 16), parseInt(r[3], 16)] : [0, 0, 0])[0],
                g: 255 * t[1],
                b: 255 * t[2],
                a: 1
            }), a
        }

        function p(e, t, r, a, o, n, i) {
            return void 0 === t && (t = 0), void 0 === r && (r = 100), void 0 === a && (a = "color" == e ? {
                r: 0,
                g: 0,
                b: 0
            } : 0), void 0 === o && (o = "color" == e ? {
                r: 255,
                g: 255,
                b: 255
            } : 100), void 0 === n && (n = !1), {
                active: !0,
                type: e,
                propName: "",
                curveFunctionName: i || "linear",
                clip: n,
                stops: [{
                    inV: t,
                    outV: a
                }, {
                    inV: r,
                    outV: o
                }]
            }
        }

        function c(e, t, r) {
            var a, o, n, i, s, l = (e = JSON.parse(JSON.stringify(e))).curveFunctionName,
                p = [],
                c = [];
            !0 === t && (t = "true"), !1 === t && (t = "false"), void 0 === t && (t = "undefined"), null === t && (t = "null"), e.randomize && !r && (t = -1e17);
            for (var u = 0; u < e.stops.length; u++) {
                if (t == (a = e.stops[u]).inV) return a.outV;
                if (a.inV = String(a.inV), "'" === (i = a.inV.substr(0, 1)) || '"' === i)
                    if ("'" === (s = a.inV.substr(a.inV.length - 1, 1)) || '"' === s) {
                        if (t == a.inV.substr(1, a.inV.length - 2)) return a.outV;
                        p.push(u)
                    } else a.inV = 0;
                else "string" == typeof a.inV && (a.inV = a.inV.replace(",", ".")), a.inV = parseFloat(a.inV) || 0
            }
            for (u = 0; u < p.length; u++) c = c.concat(e.stops.splice(p[u] - u, 1));
            if (0 < e.stops.length) {
                if (e.stops.sort(function(e, t) {
                        return e.inV - t.inV
                    }), "string" == typeof t && (t = t.replace(",", ".")), (n = parseFloat(t)) || 0 === n) {
                    switch (e.randomize && !r && (t = e.stops[0].inV + Math.random() * (e.stops[e.stops.length - 1].inV - e.stops[0].inV)), e.type) {
                        case "value":
                            o = g;
                            break;
                        case "color":
                            o = h
                    }
                    if (t < e.stops[0].inV) return e.clip ? e.stops[0].outV : o(t, e.stops[0].inV, e.stops[1].inV, e.stops[0].outV, e.stops[1].outV, l);
                    if (t >= e.stops[e.stops.length - 1].inV) return e.clip ? e.stops[e.stops.length - 1].outV : o(t, e.stops[e.stops.length - 2].inV, e.stops[e.stops.length - 1].inV, e.stops[e.stops.length - 2].outV, e.stops[e.stops.length - 1].outV, l);
                    for (u = 0; u < e.stops.length - 1; u++)
                        if (t >= e.stops[u].inV && t < e.stops[u + 1].inV) return o(t, e.stops[u].inV, e.stops[u + 1].inV, e.stops[u].outV, e.stops[u + 1].outV, l)
                }
            } else if (e.randomize && !r && 1 < c.length) return c[Math.round(Math.random() * (c.length - 1))].outV
        }

        function n(e) {
            if (!e.dataTransformers) return !1;
            for (var t in e.dataTransformers)
                if (e.dataTransformers.hasOwnProperty(t) && !0 === e.dataTransformers[t].active) return !0;
            return !1
        }

        function u(e) {
            return {
                name: e.name || "New Shape Layer Style",
                id: e.id || 1,
                fill: {
                    addFill: void 0 === e.addFill || e.addFill,
                    fillColor: m(void 0 !== e.fillColor ? e.fillColor : 16777215),
                    randomizeColors: void 0 !== e.randomizeColors && e.randomizeColors,
                    opacity: e.fillOpacity || 100
                },
                stroke: {
                    addStroke: void 0 !== e.addStroke && e.addStroke,
                    strokeColor: m(void 0 !== e.strokeColor ? e.strokeColor : 16777215),
                    sameColorAsFill: void 0 === e.strokeSameColorAsFill || e.strokeSameColorAsFill,
                    strokeWidth: e.strokeWidth || 5,
                    strokeCap: void 0 !== e.strokeCap ? e.strokeCap : 1,
                    strokeJoin: void 0 !== e.strokeJoin ? e.strokeJoin : 3,
                    dashVal: e.strokeDashVal || 0,
                    dashRoundCaps: e.strokeDashRoundCaps || !1,
                    dashSpeed: e.strokeDashSpeed || 0,
                    fillGaps: void 0 !== e.strokeFillGaps && e.strokeFillGaps,
                    strokeGapColor: m(e.strokeGapColor || 0),
                    strokeOutlineColor: m(e.strokeOutlineColor || 0),
                    strokeOutlineWidth: e.strokeOutlineWidth || 0,
                    opacity: e.strokeOpacity || 100
                },
                extrusion: e.extrusion || 0,
                dataTransformers: e.dataTransformers || {},
                blendingModeName: e.blendingModeName || "NORMAL",
                preserveTransparency: !!e.preserveTransparency
            }
        }

        function f(e, t) {
            var r = [],
                a = t || 0;
            return e.forEach(function(e) {
                a++, r.push(u({
                    id: a,
                    name: e.name || "Color " + String(a),
                    fillColor: e.color
                }))
            }), e.forEach(function(e) {
                a++, r.push(u({
                    id: a,
                    name: e.name && e.name + " Line" || "Color " + String(a) + " Line",
                    addFill: !1,
                    addStroke: !0,
                    strokeSameColorAsFill: !1,
                    strokeColor: e.color,
                    strokeWidth: 5
                }))
            }), e.forEach(function(e) {
                a++, r.push(u({
                    id: a,
                    name: e.name && e.name + " Point" || "Color " + String(a) + " Point",
                    addFill: !1,
                    addStroke: !0,
                    strokeSameColorAsFill: !1,
                    strokeColor: e.color,
                    strokeWidth: 20
                }))
            }), r
        }

        function d(e) {
            return e.extrusion = 10, e.name = "3D Buildings", e.dataTransformers = {
                extrusion: {
                    active: !0,
                    type: "value",
                    propName: "render_height",
                    clip: !0,
                    stops: [{
                        inV: "0",
                        outV: 0
                    }, {
                        inV: "500",
                        outV: 1e3
                    }]
                }
            }, e
        }
        var l = {
                linear: {
                    displayName: "Linear",
                    name: "linear"
                },
                circleRadiusToArea: {
                    name: "circleRadiusToArea",
                    displayName: "Circle Area",
                    func: function(e) {
                        return Math.sqrt(e / Math.PI)
                    }
                }
            },
            g = function(e, t, r, a, o, n) {
                if ("string" != typeof n || "linear" == n) return transformLinear(e, t, r, a, o);
                if (l[n] && l[n].func) {
                    var i = transformLinear(e, t, r, 0, 1),
                        s = l[n].func(i) / l[n].func(1);
                    return transformLinear(s, 0, 1, a, o)
                }
                return transformLinear(e, t, r, a, o)
            },
            h = function(e, t, r, a, o, n) {
                for (var i = m(a), s = m(o), l = [i.r, i.g, i.b], p = [s.r, s.g, s.b], c = [0, 0, 0], u = 0; u < 3; u++) c[u] = g(e, t, r, l[u], p[u], n);
                return {
                    r: c[0],
                    g: c[1],
                    b: c[2],
                    a: 1
                }
            },
            i = function(e, t, r, a) {
                return (t = JSON.parse(JSON.stringify(t))).dataDrivenAnimated = !1, t.dataDrivenProperty = !0, t.extrusion = s(e, t, "extrusion", r, a), t.fill.fillColor = s(e, t, "fillColor", r, a), t.fill.opacity = s(e, t, "fillOpacity", r, a), t.stroke.strokeColor = s(e, t, "strokeColor", r, a), t.stroke.strokeGapColor = s(e, t, "strokeGapColor", r, a), t.stroke.strokeWidth = s(e, t, "strokeWidth", r, a), t.stroke.strokeOutlineColor = s(e, t, "strokeOutlineColor", r, a), t.stroke.strokeOutlineWidth = s(e, t, "strokeOutlineWidth", r, a), t.stroke.dashVal = s(e, t, "strokeDashVal", r, a), t.stroke.dashSpeed = s(e, t, "strokeDashSpeed", r, a), t.stroke.opacity = s(e, t, "strokeOpacity", r, a), t
            },
            s = function(o, n, i, s, l) {
                function e(e) {
                    if (n.dataTransformers && n.dataTransformers[i] && n.dataTransformers[i].active) {
                        var t = n.dataTransformers[i];
                        if (o.properties && (void 0 !== o.properties[t.propName] || t.randomize)) {
                            if (o.properties[t.propName] instanceof Array) {
                                var r = o.properties[t.propName].map(function(e) {
                                    return c(t, e, s) || 0
                                });
                                if (r && r.length) {
                                    if (1 < r.length && (n.dataDrivenAnimated = !0), 1 != r.length && l) return r;
                                    if (r[0] || 0 === r[0]) return r[0]
                                }
                            }
                            var a = c(t, o.properties[t.propName], s);
                            if (a || 0 === a) return a
                        }
                        n.dataDrivenProperty = !1
                    }
                    return e
                }
                switch (i) {
                    case "extrusion":
                        return e(n[i]);
                    case "fillColor":
                        return e(n.fill.fillColor);
                    case "fillOpacity":
                        return e(n.fill.opacity);
                    case "strokeColor":
                        return e(n.stroke.strokeColor);
                    case "strokeGapColor":
                        return e(n.stroke.strokeGapColor);
                    case "strokeWidth":
                        return e(n.stroke.strokeWidth);
                    case "strokeOutlineColor":
                        return e(n.stroke.strokeOutlineColor);
                    case "strokeOutlineWidth":
                        return e(n.stroke.strokeOutlineWidth);
                    case "strokeDashVal":
                        return e(n.stroke.dashVal);
                    case "strokeDashSpeed":
                        return e(n.stroke.dashSpeed);
                    case "strokeOpacity":
                        return e(n.stroke.opacity);
                    default:
                        return 0
                }
                return n[propName]
            },
            t = function(e) {
                return u({
                    name: e.name,
                    id: e.id,
                    addFill: !!e.fill && e.fill.addFill,
                    fillColor: e.fill && e.fill.fillColor,
                    randomizeColors: e.fill && e.fill.randomizeColors,
                    fillOpacity: e.fill && e.fill.opacity,
                    addStroke: !!e.stroke && e.stroke.addStroke,
                    strokeColor: e.stroke && e.stroke.strokeColor,
                    strokeSameColorAsFill: e.stroke && e.stroke.sameColorAsFill,
                    strokeWidth: e.stroke && e.stroke.strokeWidth,
                    strokeCap: e.stroke && e.stroke.strokeCap,
                    strokeJoin: e.stroke && e.stroke.strokeJoin,
                    strokeDashVal: e.stroke && e.stroke.dashVal,
                    strokeDashRoundCaps: e.stroke && e.stroke.dashRoundCaps,
                    strokeDashSpeed: e.stroke && e.stroke.dashSpeed,
                    strokeFillGaps: e.stroke && e.stroke.fillGaps,
                    strokeGapColor: e.stroke && e.stroke.strokeGapColor,
                    strokeOutlineColor: e.stroke && e.stroke.strokeOutlineColor,
                    strokeOutlineWidth: e.stroke && e.stroke.strokeOutlineWidth,
                    strokeOpacity: e.stroke && e.stroke.opacity,
                    extrusion: e.extrusion,
                    dataTransformers: e.dataTransformers,
                    blendingModeName: e.blendingModeName,
                    preserveTransparency: e.preserveTransparency
                })
            },
            y = function(e, t) {
                var r = t || 0,
                    a = e.colors.map(function(e, t) {
                        return {
                            color: e.color,
                            name: "Label color " + (t + 1)
                        }
                    });
                return f(a || [], r)
            },
            S = function(l, p, t) {
                return new Promise(function(s, e) {
                    mapboxGlTileRenderer.getStyleInterfaceImageColors(l, t).then(function(e) {
                        function a(e) {
                            var r = !0,
                                a = {
                                    id: e.id,
                                    name: e.name
                                };
                            e.id = 0, e.name = "";
                            var o = JSON.stringify(e);
                            e.id = a.id, e.name = a.name, n.forEach(function(e) {
                                var t = {
                                    id: e.id,
                                    name: e.name
                                };
                                e.id = 0, e.name = "", JSON.stringify(e) == o && (r = !1, t.name += ", " + a.name), e.id = t.id, e.name = t.name
                            }), r && n.push(e)
                        }
                        var t, r = mapStyler.getMapboxStyleFromStyleInterface(l),
                            n = f(e, o = p || 0),
                            o = n.length + o,
                            i = !1;
                        r.layers.forEach(function(e) {
                            switch (o++, e.type.toUpperCase()) {
                                case "BACKGROUND":
                                    a(u({
                                        id: o,
                                        name: replaceAll(e.id, "_", " "),
                                        fillColor: mapStyler.normalizeColor("string" == typeof e.paint["background-color"] && e.paint["background-color"] || "black"),
                                        fillOpacity: 100 * ("number" == typeof e.paint["background-opacity"] && e.paint["background-opacity"] || 1)
                                    }));
                                    break;
                                case "FILL":
                                    var t, r = u({
                                        id: o,
                                        name: replaceAll(e.id, "_", " "),
                                        fillColor: mapStyler.normalizeColor("string" == typeof e.paint["fill-color"] && e.paint["fill-color"] || "black"),
                                        fillOpacity: 100 * ("number" == typeof e.paint["fill-opacity"] && e.paint["fill-opacity"] || 1)
                                    });
                                    a(r), !i && -1 < e.id.toUpperCase().indexOf("BUILDING") && (o++, (t = d(JSON.parse(JSON.stringify(r)))).id = o, a(t), i = !0);
                                    break;
                                case "LINE":
                                    a(u({
                                        id: o,
                                        name: replaceAll(e.id, "_", " "),
                                        addFill: !1,
                                        addStroke: !0,
                                        strokeSameColorAsFill: !1,
                                        strokeColor: mapStyler.normalizeColor("string" == typeof e.paint["line-color"] && e.paint["line-color"] || "black"),
                                        strokeOpacity: 100 * ("number" == typeof e.paint["line-opacity"] && e.paint["line-opacity"] || 1),
                                        strokeWidth: "number" == typeof e.paint["line-width"] && e.paint["line-width"] || (e.paint["line-width"] && "number" == typeof e.paint["line-width"].base && e.paint["line-width"].base) * window.devicePixelRatio || 2,
                                        strokeDashVal: e.paint["line-dasharray"] ? .5 : 0
                                    }))
                            }
                        }), i || (o++, (t = d(JSON.parse(JSON.stringify(n[0])))).id = o, n.push(t)), s(n)
                    }).catch(e)
                })
            };
        return {
            isDrawingOptionsDataTransforming: n,
            isDrawingOptionsDataTransformingType: function(e, t) {
                return !!n(e) && (e.dataTransformers && e.dataTransformers[t] && e.dataTransformers[t].active)
            },
            isDrawingOptionsDataTransformingNotRandomly: function(e) {
                if (!e.dataTransformers) return !1;
                for (var t in e.dataTransformers)
                    if (e.dataTransformers.hasOwnProperty(t) && !0 === e.dataTransformers[t].active && !e.dataTransformers[t].randomize) return !0;
                return !1
            },
            transformToFeature: function(e, t, r, a) {
                return t && n(t) ? i(e, t, r, a) : t
            },
            normalizeColor: m,
            dataTransformerFactory: p,
            getDrawingOptionOfFeature: function(e) {
                return e.properties && e.properties.GEOlayersDrawingOption && "object" == typeof e.properties.GEOlayersDrawingOption ? t(e.properties.GEOlayersDrawingOption) : void 0
            },
            setDrawingOptionOfFeature: function(e, t) {
                e.properties ? e.properties.GEOlayersDrawingOption = JSON.parse(angular.toJson(t)) : e.properties = {
                    GEOlayersDrawingOption: JSON.parse(angular.toJson(t))
                }
            },
            removeDrawingOptionOfFeature: function(e) {
                e.properties && e.properties.GEOlayersDrawingOption && delete e.properties.GEOlayersDrawingOption
            },
            getDrawingOptionsSetFromStyleInterface: S,
            getDrawingOptionsSetFromMapcomp: function(a) {
                return new Promise(function(t, e) {
                    var r = 0;
                    S(a.styleInterface, r, a).then(function(e) {
                        r = e[e.length - 1].id, e = e.concat(y(a.data.mapcompLabelInterface, r)), t(e)
                    }).catch(function(e) {
                        t(y(a.data.mapcompLabelInterface, 0))
                    })
                })
            },
            getDrawingOptionsSetFromColors: f,
            add3DBuildingTransformers: d,
            getColors: function(e) {
                var t, r = [];
                return e.forEach(function(e) {
                    e.fill.addFill && (t = JSON.stringify(mapStyler.normalizeColor(e.fill.fillColor)), r.indexOf(t) < 0 && r.push(t)), e.stroke.addStroke && (t = JSON.stringify(mapStyler.normalizeColor(e.stroke.strokeColor)), r.indexOf(t) < 0 && r.push(t)), e.stroke.fillGaps && (t = JSON.stringify(mapStyler.normalizeColor(e.stroke.strokeGapColor)), r.indexOf(t) < 0 && r.push(t)), e.stroke.strokeOutlineWidth && (t = JSON.stringify(mapStyler.normalizeColor(e.stroke.strokeOutlineColor)), r.indexOf(t) < 0 && r.push(t))
                }), r.map(function(e, t) {
                    return {
                        name: "Shape Layer Style Color " + String(t),
                        color: JSON.parse(e)
                    }
                })
            },
            mergeDrawingOptions: function(r, e) {
                var t, a, o = 0,
                    n = [];
                return r.forEach(function(e) {
                    t = e.id, e.id = 0, delete e.$$hashKey, n.push(JSON.stringify(e)), e.id = t, o = Math.max(o, e.id)
                }), o++, e.forEach(function(e, t) {
                    e.id = 0, delete e.$$hashKey, a = JSON.stringify(e), -1 == n.indexOf(a) && (e.id = o, r.push(e), o++)
                }), r
            },
            getBorderValues: function(e) {
                var t = {
                    strokeWidthMin: 1 / 0,
                    strokeWidthMax: -1 / 0
                };
                return e.forEach(function(e) {
                    t.strokeWidthMin = Math.min(t.strokeWidthMin, e.stroke.addStroke ? e.stroke.strokeWidth : 0), t.strokeWidthMax = Math.max(t.strokeWidthMax, e.stroke.addStroke ? e.stroke.strokeWidth : 0)
                }), t
            },
            normalizeDrawingOption: t,
            curveFunctions: l,
            addDataTransformer: function(e, t, r, a, o, n, i, s, l) {
                switch (s = null == s || s, e.dataTransformers || (e.dataTransformers = {}), t) {
                    case "extrusion":
                        e.dataTransformers[t] = p("value", a || "0", o || "100", n || 0, i || 1e3, s, l);
                        break;
                    case "fillColor":
                        e.dataTransformers[t] = p("color", a || "0", o || "100", n || {
                            r: 0,
                            g: 0,
                            b: 0
                        }, i || {
                            r: 255,
                            g: 255,
                            b: 255
                        }, s, l);
                        break;
                    case "fillOpacity":
                        e.dataTransformers[t] = p("value", a || "0", o || "100", n || 0, i || 100, s, l);
                        break;
                    case "strokeColor":
                    case "strokeGapColor":
                        e.dataTransformers[t] = p("color", a || "0", o || "100", n || {
                            r: 0,
                            g: 0,
                            b: 0
                        }, i || {
                            r: 255,
                            g: 255,
                            b: 255
                        }, s, l);
                        break;
                    case "strokeWidth":
                        e.dataTransformers[t] = p("value", a || "0", o || "100", n || 0, i || 30, s, l || "circleRadiusToArea");
                        break;
                    case "strokeOutlineColor":
                        e.dataTransformers[t] = p("color", a || "0", o || "100", n || {
                            r: 0,
                            g: 0,
                            b: 0
                        }, i || {
                            r: 255,
                            g: 255,
                            b: 255
                        }, s, l);
                        break;
                    case "strokeOutlineWidth":
                        e.dataTransformers[t] = p("value", a || "0", o || "100", n || 0, i || 30, s, l || "circleRadiusToArea");
                        break;
                    case "strokeDashVal":
                        e.dataTransformers[t] = p("value", a || "0", o || "100", n || 0, i || 1, s, l);
                        break;
                    case "strokeDashSpeed":
                    case "strokeOpacity":
                        e.dataTransformers[t] = p("value", a || "0", o || "100", n || 0, i || 100, s, l)
                }
                e.dataTransformers[t].propName = r || ""
            },
            drawingOptionFactory: u,
            dataTransformingDrawingOptionFactory: function(e, t, r, a, o, n, i, s) {
                var l = drawingOptionHelpers.drawingOptionFactory({
                    name: "Styled by: '" + t + "'",
                    addFill: -1 < e.indexOf("fill") || "extrusion" == e,
                    addStroke: -1 < e.indexOf("stroke"),
                    strokeDashVal: -1 < e.indexOf("GapColor") || -1 < e.indexOf("DashSpeed") ? 1 : 0,
                    strokeFillGaps: -1 < e.indexOf("GapColor"),
                    strokeSameColorAsFill: -1 == e.indexOf("stroke")
                });
                return drawingOptionHelpers.addDataTransformer(l, e, t, r, a, o, n, i, s), l
            },
            availableDataTransformers: [{
                name: "Fill Color",
                stylePropName: "fillColor"
            }, {
                name: "Fill Opacity",
                stylePropName: "fillOpacity"
            }, {
                name: "Stroke / Point Color",
                stylePropName: "strokeColor"
            }, {
                name: "Stroke / Point Width",
                stylePropName: "strokeWidth"
            }, {
                name: "Stroke / Point Opacity",
                stylePropName: "strokeOpacity"
            }, {
                name: "Stroke / Point Outline Color",
                stylePropName: "strokeOutlineColor"
            }, {
                name: "Stroke / Point Outline Width",
                stylePropName: "strokeOutlineWidth"
            }, {
                name: "Stroke Dashes",
                stylePropName: "strokeDashVal"
            }, {
                name: "Dash Speed",
                stylePropName: "strokeDashSpeed"
            }, {
                name: "Stroke Gap Color",
                stylePropName: "strokeGapColor"
            }, {
                name: "Extrusion",
                stylePropName: "extrusion"
            }],
            transformColor: h,
            normalizeDrawingOptionsData: function(e) {
                return e instanceof Array ? e.map(t) : e.GL3jsonType && "drawingOptionsSet" == e.GL3jsonType ? e.drawingOptionsSet.map(t) : []
            },
            getCssGradientFromDataTransformer: function(e) {
                if (e && e.stops && e.stops.length) {
                    function r(e) {
                        return "rgb(" + (e = m(e)).r + "," + e.g + "," + e.b + ")"
                    }
                    var o, n, t, a, i = e.stops,
                        s = "linear-gradient(90deg";
                    return 1 === i.length ? s += "," + r(i[0].outV) + " 0%," + r(i[0].outV) + " 100%" : (o = [], n = [], i = i.map(function(e) {
                        var t = parseFloat(String(e.inV).replace(",", ".")),
                            r = !isNaN(t),
                            a = {
                                inV: r ? t : e.inV,
                                outV: e.outV
                            };
                        return r ? n.push(a) : o.push(a), a
                    }), 1 === n.length && (o.push(n[0]), n = []), n.length && (n.sort(function(e, t) {
                        return e.inV - t.inV
                    }), t = n[0].inV, a = n[n.length - 1].inV, n.forEach(function(e) {
                        s += "," + r(e.outV) + " " + (transformLinear(e.inV, t, a, 5, transformLinear(n.length, 0, i.length, 5, 95)) || 0) + "%"
                    })), o.forEach(function(e, t) {
                        s += "," + r(e.outV) + " " + (transformLinear(t + n.length, 0, i.length, 5, 95) || 0) + "%," + r(e.outV) + " " + (transformLinear(t + n.length + 1, 0, i.length, 5, 95) || 0) + "%"
                    })), s += ")"
                }
                return null
            }
        }
    }(),
    defaultDrawingOptions = [{
        name: "white",
        id: 48,
        fill: {
            addFill: !0,
            fillColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 128,
                b: 64,
                a: 1
            },
            sameColorAsFill: !0,
            strokeWidth: 20,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "grey",
        id: 49,
        fill: {
            addFill: !0,
            fillColor: {
                r: 159,
                g: 159,
                b: 159,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 128,
                b: 64,
                a: 1
            },
            sameColorAsFill: !0,
            strokeWidth: 20,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "orange",
        id: 47,
        fill: {
            addFill: !0,
            fillColor: {
                r: 255,
                g: 128,
                b: 64,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 128,
                b: 64,
                a: 1
            },
            sameColorAsFill: !0,
            strokeWidth: 20,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "pink",
        id: 52,
        fill: {
            addFill: !0,
            fillColor: {
                r: 252,
                g: 0,
                b: 109,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 252,
                g: 0,
                b: 109,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "dark grey dashed 3px",
        id: 38,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 42,
                g: 53,
                b: 54,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 3,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: .716,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "transit default",
        id: 53,
        fill: {
            addFill: !0,
            fillColor: {
                r: 61,
                g: 77,
                b: 78,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 42,
                g: 53,
                b: 54,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 3,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "white dashed 3px",
        id: 35,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 3,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: .255,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "white 2px",
        id: 34,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 2,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "white 3px",
        id: 33,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 3,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "white 5px",
        id: 29,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "orange 2px",
        id: 51,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 128,
                b: 64,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 2,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "orange 3px",
        id: 50,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 128,
                b: 64,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 3,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "orange 5px",
        id: 46,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 128,
                b: 64,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "pink 5px",
        id: 45,
        fill: {
            addFill: !1,
            fillColor: {
                r: 252,
                g: 0,
                b: 109,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 252,
                g: 0,
                b: 109,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "grey border 2px",
        id: 37,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 180,
                g: 180,
                b: 180,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 2,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "grey border 3px",
        id: 21,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 180,
                g: 180,
                b: 180,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 3,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "grey border 5px",
        id: 27,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 159,
                g: 159,
                b: 159,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "disputed border 5px",
        id: 30,
        fill: {
            addFill: !1,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 50
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: .779,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 70
        },
        extrusion: 0
    }, {
        name: "earth",
        id: 24,
        fill: {
            addFill: !0,
            fillColor: {
                r: 212,
                g: 212,
                b: 212,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "water",
        id: 22,
        fill: {
            addFill: !0,
            fillColor: {
                r: 0,
                g: 171,
                b: 192,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !0,
            strokeWidth: 3,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "landuse default",
        id: 44,
        fill: {
            addFill: !0,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 15
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "urban area",
        id: 39,
        fill: {
            addFill: !0,
            fillColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            randomizeColors: !1,
            opacity: 25
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "park",
        id: 40,
        fill: {
            addFill: !0,
            fillColor: {
                r: 36,
                g: 186,
                b: 167,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "buildings",
        id: 23,
        fill: {
            addFill: !0,
            fillColor: {
                r: 127,
                g: 127,
                b: 127,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "3D buildings",
        id: 54,
        fill: {
            addFill: !0,
            fillColor: {
                r: 127,
                g: 127,
                b: 127,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !1,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 5,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 10
    }, {
        name: "capital point",
        id: 41,
        fill: {
            addFill: !1,
            fillColor: {
                r: 252,
                g: 0,
                b: 109,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 252,
                g: 0,
                b: 109,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 20,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "city point",
        id: 42,
        fill: {
            addFill: !1,
            fillColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 20,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }, {
        name: "point",
        id: 43,
        fill: {
            addFill: !1,
            fillColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            randomizeColors: !1,
            opacity: 100
        },
        stroke: {
            addStroke: !0,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 1
            },
            sameColorAsFill: !1,
            strokeWidth: 10,
            strokeCap: 1,
            strokeJoin: 2,
            dashVal: 0,
            fillGaps: !1,
            strokeGapColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineColor: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            },
            strokeOutlineWidth: 0,
            opacity: 100
        },
        extrusion: 0
    }].map(drawingOptionHelpers.normalizeDrawingOption),
    languages = [{
        id: 0,
        name: "Afrikaans - South Africa",
        ISO639: "af",
        IETFBCP47: "af-ZA",
        units: "km"
    }, {
        id: 1,
        name: "Albanian - Albania",
        ISO639: "sq",
        IETFBCP47: "sq-AL",
        units: "km"
    }, {
        id: 2,
        name: "Arabic - Algeria",
        ISO639: "ar",
        IETFBCP47: "ar-DZ",
        units: "km"
    }, {
        id: 3,
        name: "Arabic - Bahrain",
        ISO639: "ar",
        IETFBCP47: "ar-BH",
        units: "km"
    }, {
        id: 4,
        name: "Arabic - Egypt",
        ISO639: "ar",
        IETFBCP47: "ar-EG",
        units: "km"
    }, {
        id: 5,
        name: "Arabic - Iraq",
        ISO639: "ar",
        IETFBCP47: "ar-IQ",
        units: "km"
    }, {
        id: 6,
        name: "Arabic - Jordan",
        ISO639: "ar",
        IETFBCP47: "ar-JO",
        units: "km"
    }, {
        id: 7,
        name: "Arabic - Kuwait",
        ISO639: "ar",
        IETFBCP47: "ar-KW",
        units: "km"
    }, {
        id: 8,
        name: "Arabic - Lebanon",
        ISO639: "ar",
        IETFBCP47: "ar-LB",
        units: "km"
    }, {
        id: 9,
        name: "Arabic - Libya",
        ISO639: "ar",
        IETFBCP47: "ar-LY",
        units: "km"
    }, {
        id: 10,
        name: "Arabic - Morocco",
        ISO639: "ar",
        IETFBCP47: "ar-MA",
        units: "km"
    }, {
        id: 11,
        name: "Arabic - Oman",
        ISO639: "ar",
        IETFBCP47: "ar-OM",
        units: "km"
    }, {
        id: 12,
        name: "Arabic - Qatar",
        ISO639: "ar",
        IETFBCP47: "ar-QA",
        units: "km"
    }, {
        id: 13,
        name: "Arabic - Saudi Arabia",
        ISO639: "ar",
        IETFBCP47: "ar-SA",
        units: "km"
    }, {
        id: 14,
        name: "Arabic - Syria",
        ISO639: "ar",
        IETFBCP47: "ar-SY",
        units: "km"
    }, {
        id: 15,
        name: "Arabic - Tunisia",
        ISO639: "ar",
        IETFBCP47: "ar-TN",
        units: "km"
    }, {
        id: 16,
        name: "Arabic - United Arab Emirates",
        ISO639: "ar",
        IETFBCP47: "ar-AE",
        units: "km"
    }, {
        id: 17,
        name: "Arabic - Yemen",
        ISO639: "ar",
        IETFBCP47: "ar-YE",
        units: "km"
    }, {
        id: 18,
        name: "Armenian - Armenia",
        ISO639: "hy",
        IETFBCP47: "hy-AM",
        units: "km"
    }, {
        id: 19,
        name: "Azeri (Cyrillic) - Azerbaijan",
        ISO639: "az",
        IETFBCP47: "Cy-az-AZ",
        units: "km"
    }, {
        id: 20,
        name: "Azeri (Latin) - Azerbaijan",
        ISO639: "az",
        IETFBCP47: "Lt-az-AZ",
        units: "km"
    }, {
        id: 21,
        name: "Basque - Basque",
        ISO639: "eu",
        IETFBCP47: "eu-ES",
        units: "km"
    }, {
        id: 22,
        name: "Belarusian - Belarus",
        ISO639: "be",
        IETFBCP47: "be-BY",
        units: "km"
    }, {
        id: 23,
        name: "Bulgarian - Bulgaria",
        ISO639: "bg",
        IETFBCP47: "bg-BG",
        units: "km"
    }, {
        id: 24,
        name: "Catalan - Catalan",
        ISO639: "ca",
        IETFBCP47: "ca-ES",
        units: "km"
    }, {
        id: 25,
        name: "Chinese - China",
        ISO639: "zh",
        IETFBCP47: "zh-CN",
        units: "km"
    }, {
        id: 26,
        name: "Chinese - Hong Kong SAR",
        ISO639: "zh",
        IETFBCP47: "zh-HK",
        units: "km"
    }, {
        id: 27,
        name: "Chinese - Macau SAR",
        ISO639: "zh",
        IETFBCP47: "zh-MO",
        units: "km"
    }, {
        id: 28,
        name: "Chinese - Singapore",
        ISO639: "zh",
        IETFBCP47: "zh-SG",
        units: "km"
    }, {
        id: 29,
        name: "Chinese - Taiwan",
        ISO639: "zh",
        IETFBCP47: "zh-TW",
        units: "km"
    }, {
        id: 30,
        name: "Chinese (Simplified)",
        ISO639: "zh",
        IETFBCP47: "zh-Hans",
        units: "km"
    }, {
        id: 31,
        name: "Chinese (Traditional)",
        ISO639: "zh",
        ISO639_prefer: "zht",
        IETFBCP47: "zh-Hant",
        units: "km"
    }, {
        id: 32,
        name: "Croatian - Croatia",
        ISO639: "hr",
        IETFBCP47: "hr-HR",
        units: "km"
    }, {
        id: 33,
        name: "Czech - Czech Republic",
        ISO639: "cs",
        IETFBCP47: "cs-CZ",
        units: "km"
    }, {
        id: 34,
        name: "Danish - Denmark",
        ISO639: "da",
        IETFBCP47: "da-DK",
        units: "km"
    }, {
        id: 35,
        name: "Dhivehi - Maldives",
        ISO639: "di",
        IETFBCP47: "div-MV",
        units: "km"
    }, {
        id: 36,
        name: "Dutch - Belgium",
        ISO639: "nl",
        IETFBCP47: "nl-BE",
        units: "km"
    }, {
        id: 37,
        name: "Dutch - The Netherlands",
        ISO639: "nl",
        IETFBCP47: "nl-NL",
        units: "km"
    }, {
        id: 38,
        name: "English - Australia",
        ISO639: "en",
        IETFBCP47: "en-AU",
        units: "km"
    }, {
        id: 39,
        name: "English - Belize",
        ISO639: "en",
        IETFBCP47: "en-BZ",
        units: "km"
    }, {
        id: 40,
        name: "English - Canada",
        ISO639: "en",
        IETFBCP47: "en-CA",
        units: "km"
    }, {
        id: 41,
        name: "English - Caribbean",
        ISO639: "en",
        IETFBCP47: "en-CB",
        units: "km"
    }, {
        id: 42,
        name: "English - Ireland",
        ISO639: "en",
        IETFBCP47: "en-IE",
        units: "km"
    }, {
        id: 43,
        name: "English - Jamaica",
        ISO639: "en",
        IETFBCP47: "en-JM",
        units: "km"
    }, {
        id: 44,
        name: "English - New Zealand",
        ISO639: "en",
        IETFBCP47: "en-NZ",
        units: "km"
    }, {
        id: 45,
        name: "English - Philippines",
        ISO639: "en",
        IETFBCP47: "en-PH",
        units: "km"
    }, {
        id: 46,
        name: "English - South Africa",
        ISO639: "en",
        IETFBCP47: "en-ZA",
        units: "km"
    }, {
        id: 47,
        name: "English - Trinidad and Tobago",
        ISO639: "en",
        IETFBCP47: "en-TT",
        units: "km"
    }, {
        id: 48,
        name: "English - United Kingdom",
        ISO639: "en",
        IETFBCP47: "en-GB",
        units: "mi"
    }, {
        id: 49,
        name: "English - United States",
        ISO639: "en",
        IETFBCP47: "en-US",
        units: "mi"
    }, {
        id: 50,
        name: "English - Zimbabwe",
        ISO639: "en",
        IETFBCP47: "en-ZW",
        units: "km"
    }, {
        id: 51,
        name: "Estonian - Estonia",
        ISO639: "et",
        IETFBCP47: "et-EE",
        units: "km"
    }, {
        id: 52,
        name: "Faroese - Faroe Islands",
        ISO639: "fo",
        IETFBCP47: "fo-FO",
        units: "km"
    }, {
        id: 53,
        name: "Farsi - Iran",
        ISO639: "fa",
        IETFBCP47: "fa-IR",
        units: "km"
    }, {
        id: 54,
        name: "Finnish - Finland",
        ISO639: "fi",
        IETFBCP47: "fi-FI",
        units: "km"
    }, {
        id: 55,
        name: "French - Belgium",
        ISO639: "fr",
        IETFBCP47: "fr-BE",
        units: "km"
    }, {
        id: 56,
        name: "French - Canada",
        ISO639: "fr",
        IETFBCP47: "fr-CA",
        units: "km"
    }, {
        id: 57,
        name: "French - France",
        ISO639: "fr",
        IETFBCP47: "fr-FR",
        units: "km"
    }, {
        id: 58,
        name: "French - Luxembourg",
        ISO639: "fr",
        IETFBCP47: "fr-LU",
        units: "km"
    }, {
        id: 59,
        name: "French - Monaco",
        ISO639: "fr",
        IETFBCP47: "fr-MC",
        units: "km"
    }, {
        id: 60,
        name: "French - Switzerland",
        ISO639: "fr",
        IETFBCP47: "fr-CH",
        units: "km"
    }, {
        id: 61,
        name: "Galician - Galician",
        ISO639: "gl",
        IETFBCP47: "gl-ES",
        units: "km"
    }, {
        id: 62,
        name: "Georgian - Georgia",
        ISO639: "ka",
        IETFBCP47: "ka-GE",
        units: "km"
    }, {
        id: 63,
        name: "German - Austria",
        ISO639: "de",
        IETFBCP47: "de-AT",
        units: "km"
    }, {
        id: 64,
        name: "German - Germany",
        ISO639: "de",
        IETFBCP47: "de-DE",
        units: "km"
    }, {
        id: 65,
        name: "German - Liechtenstein",
        ISO639: "de",
        IETFBCP47: "de-LI",
        units: "km"
    }, {
        id: 66,
        name: "German - Luxembourg",
        ISO639: "de",
        IETFBCP47: "de-LU",
        units: "km"
    }, {
        id: 67,
        name: "German - Switzerland",
        ISO639: "de",
        IETFBCP47: "de-CH",
        units: "km"
    }, {
        id: 68,
        name: "Greek - Greece",
        ISO639: "el",
        IETFBCP47: "el-GR",
        units: "km"
    }, {
        id: 69,
        name: "Gujarati - India",
        ISO639: "gu",
        IETFBCP47: "gu-IN",
        units: "km"
    }, {
        id: 70,
        name: "Hebrew - Israel",
        ISO639: "he",
        IETFBCP47: "he-IL",
        units: "km"
    }, {
        id: 71,
        name: "Hindi - India",
        ISO639: "hi",
        IETFBCP47: "hi-IN",
        units: "km"
    }, {
        id: 72,
        name: "Hungarian - Hungary",
        ISO639: "hu",
        IETFBCP47: "hu-HU",
        units: "km"
    }, {
        id: 73,
        name: "Icelandic - Iceland",
        ISO639: "is",
        IETFBCP47: "is-IS",
        units: "km"
    }, {
        id: 74,
        name: "Indonesian - Indonesia",
        ISO639: "id",
        IETFBCP47: "id-ID",
        units: "km"
    }, {
        id: 135,
        name: "Irish",
        ISO639: "ga",
        IETFBCP47: "ga-GA",
        units: "km"
    }, {
        id: 75,
        name: "Italian - Italy",
        ISO639: "it",
        IETFBCP47: "it-IT",
        units: "km"
    }, {
        id: 76,
        name: "Italian - Switzerland",
        ISO639: "it",
        IETFBCP47: "it-CH",
        units: "km"
    }, {
        id: 77,
        name: "Japanese - Japan",
        ISO639: "ja",
        IETFBCP47: "ja-JP",
        units: "km"
    }, {
        id: 78,
        name: "Kannada - India",
        ISO639: "kn",
        IETFBCP47: "kn-IN",
        units: "km"
    }, {
        id: 79,
        name: "Kazakh - Kazakhstan",
        ISO639: "kk",
        IETFBCP47: "kk-KZ",
        units: "km"
    }, {
        id: 80,
        name: "Korean - Korea",
        ISO639: "ko",
        IETFBCP47: "ko-KR",
        units: "km"
    }, {
        id: 81,
        name: "Kyrgyz - Kazakhstan",
        ISO639: "ky",
        IETFBCP47: "ky-KZ",
        units: "km"
    }, {
        id: 82,
        name: "Latvian - Latvia",
        ISO639: "lv",
        IETFBCP47: "lv-LV",
        units: "km"
    }, {
        id: 83,
        name: "Lithuanian - Lithuania",
        ISO639: "lt",
        IETFBCP47: "lt-LT",
        units: "km"
    }, {
        id: 84,
        name: "Macedonian (FYROM)",
        ISO639: "mk",
        IETFBCP47: "mk-MK",
        units: "km"
    }, {
        id: 85,
        name: "Malay - Brunei",
        ISO639: "ms",
        IETFBCP47: "ms-BN",
        units: "km"
    }, {
        id: 86,
        name: "Malay - Malaysia",
        ISO639: "ms",
        IETFBCP47: "ms-MY",
        units: "km"
    }, {
        id: 87,
        name: "Marathi - India",
        ISO639: "mr",
        IETFBCP47: "mr-IN",
        units: "km"
    }, {
        id: 88,
        name: "Mongolian - Mongolia",
        ISO639: "mn",
        IETFBCP47: "mn-MN",
        units: "km"
    }, {
        id: 89,
        name: "Norwegian (BokmÃ¥l) - Norway",
        ISO639: "nb",
        IETFBCP47: "nb-NO",
        units: "km"
    }, {
        id: 90,
        name: "Norwegian (Nynorsk) - Norway",
        ISO639: "nn",
        IETFBCP47: "nn-NO",
        units: "km"
    }, {
        id: 91,
        name: "Polish - Poland",
        ISO639: "pl",
        IETFBCP47: "pl-PL",
        units: "km"
    }, {
        id: 92,
        name: "Portuguese - Brazil",
        ISO639: "pt",
        IETFBCP47: "pt-BR",
        units: "km"
    }, {
        id: 93,
        name: "Portuguese - Portugal",
        ISO639: "pt",
        IETFBCP47: "pt-PT",
        units: "km"
    }, {
        id: 94,
        name: "Punjabi - India",
        ISO639: "pa",
        IETFBCP47: "pa-IN",
        units: "km"
    }, {
        id: 95,
        name: "Romanian - Romania",
        ISO639: "ro",
        IETFBCP47: "ro-RO",
        units: "km"
    }, {
        id: 96,
        name: "Russian - Russia",
        ISO639: "ru",
        IETFBCP47: "ru-RU",
        units: "km"
    }, {
        id: 97,
        name: "Sanskrit - India",
        ISO639: "sa",
        IETFBCP47: "sa-IN",
        units: "km"
    }, {
        id: 136,
        name: "Scottish Gaelic",
        ISO639: "ga",
        IETFBCP47: "ga-GD",
        units: "km"
    }, {
        id: 98,
        name: "Serbian (Cyrillic) - Serbia",
        ISO639: "sr",
        IETFBCP47: "Cy-sr-SP",
        units: "km"
    }, {
        id: 99,
        name: "Serbian (Latin) - Serbia",
        ISO639: "sr",
        IETFBCP47: "Lt-sr-SP",
        units: "km"
    }, {
        id: 100,
        name: "Slovak - Slovakia",
        ISO639: "sk",
        IETFBCP47: "sk-SK",
        units: "km"
    }, {
        id: 101,
        name: "Slovenian - Slovenia",
        ISO639: "sl",
        IETFBCP47: "sl-SI",
        units: "km"
    }, {
        id: 102,
        name: "Spanish - Argentina",
        ISO639: "es",
        IETFBCP47: "es-AR",
        units: "km"
    }, {
        id: 103,
        name: "Spanish - Bolivia",
        ISO639: "es",
        IETFBCP47: "es-BO",
        units: "km"
    }, {
        id: 104,
        name: "Spanish - Chile",
        ISO639: "es",
        IETFBCP47: "es-CL",
        units: "km"
    }, {
        id: 105,
        name: "Spanish - Colombia",
        ISO639: "es",
        IETFBCP47: "es-CO",
        units: "km"
    }, {
        id: 106,
        name: "Spanish - Costa Rica",
        ISO639: "es",
        IETFBCP47: "es-CR",
        units: "km"
    }, {
        id: 107,
        name: "Spanish - Dominican Republic",
        ISO639: "es",
        IETFBCP47: "es-DO",
        units: "km"
    }, {
        id: 108,
        name: "Spanish - Ecuador",
        ISO639: "es",
        IETFBCP47: "es-EC",
        units: "km"
    }, {
        id: 109,
        name: "Spanish - El Salvador",
        ISO639: "es",
        IETFBCP47: "es-SV",
        units: "km"
    }, {
        id: 110,
        name: "Spanish - Guatemala",
        ISO639: "es",
        IETFBCP47: "es-GT",
        units: "km"
    }, {
        id: 111,
        name: "Spanish - Honduras",
        ISO639: "es",
        IETFBCP47: "es-HN",
        units: "km"
    }, {
        id: 112,
        name: "Spanish - Mexico",
        ISO639: "es",
        IETFBCP47: "es-MX",
        units: "km"
    }, {
        id: 113,
        name: "Spanish - Nicaragua",
        ISO639: "es",
        IETFBCP47: "es-NI",
        units: "km"
    }, {
        id: 114,
        name: "Spanish - Panama",
        ISO639: "es",
        IETFBCP47: "es-PA",
        units: "km"
    }, {
        id: 115,
        name: "Spanish - Paraguay",
        ISO639: "es",
        IETFBCP47: "es-PY",
        units: "km"
    }, {
        id: 116,
        name: "Spanish - Peru",
        ISO639: "es",
        IETFBCP47: "es-PE",
        units: "km"
    }, {
        id: 117,
        name: "Spanish - Puerto Rico",
        ISO639: "es",
        IETFBCP47: "es-PR",
        units: "km"
    }, {
        id: 118,
        name: "Spanish - Spain",
        ISO639: "es",
        IETFBCP47: "es-ES",
        units: "km"
    }, {
        id: 119,
        name: "Spanish - Uruguay",
        ISO639: "es",
        IETFBCP47: "es-UY",
        units: "km"
    }, {
        id: 120,
        name: "Spanish - Venezuela",
        ISO639: "es",
        IETFBCP47: "es-VE",
        units: "km"
    }, {
        id: 121,
        name: "Swahili - Kenya",
        ISO639: "sw",
        IETFBCP47: "sw-KE",
        units: "km"
    }, {
        id: 122,
        name: "Swedish - Finland",
        ISO639: "sv",
        IETFBCP47: "sv-FI",
        units: "km"
    }, {
        id: 123,
        name: "Swedish - Sweden",
        ISO639: "sv",
        IETFBCP47: "sv-SE",
        units: "km"
    }, {
        id: 124,
        name: "Syriac - Syria",
        ISO639: "ar",
        IETFBCP47: "syr-SY",
        units: "km"
    }, {
        id: 125,
        name: "Tamil - India",
        ISO639: "ta",
        IETFBCP47: "ta-IN",
        units: "km"
    }, {
        id: 126,
        name: "Tatar - Russia",
        ISO639: "tt",
        IETFBCP47: "tt-RU",
        units: "km"
    }, {
        id: 127,
        name: "Telugu - India",
        ISO639: "te",
        IETFBCP47: "te-IN",
        units: "km"
    }, {
        id: 128,
        name: "Thai - Thailand",
        ISO639: "th",
        IETFBCP47: "th-TH",
        units: "km"
    }, {
        id: 129,
        name: "Turkish - Turkey",
        ISO639: "tr",
        IETFBCP47: "tr-TR",
        units: "km"
    }, {
        id: 130,
        name: "Ukrainian - Ukraine",
        ISO639: "uk",
        IETFBCP47: "uk-UA",
        units: "km"
    }, {
        id: 131,
        name: "Urdu - Pakistan",
        ISO639: "ur",
        IETFBCP47: "ur-PK",
        units: "km"
    }, {
        id: 132,
        name: "Uzbek (Cyrillic) - Uzbekistan",
        ISO639: "uz",
        IETFBCP47: "Cy-uz-UZ",
        units: "km"
    }, {
        id: 133,
        name: "Uzbek (Latin) - Uzbekistan",
        ISO639: "uz",
        IETFBCP47: "Lt-uz-UZ",
        units: "km"
    }, {
        id: 134,
        name: "Vietnamese - Vietnam",
        ISO639: "VIT",
        IETFBCP47: "vi-VN",
        units: "km"
    }, {
        id: 137,
        name: "Welsh",
        ISO639: "cy",
        IETFBCP47: "cy-CY",
        units: "km"
    }],
    xhrDownloader = {
        download: function(i, s, l) {
            return new Promise(function(t, n) {
                fs.ensureDir(path.dirname(s), function(e) {
                    var r, a, o;
                    e ? n(e) : ((r = new stream.Readable)._read = function(e) {}, r.pipe(fs.createWriteStream(s)).on("finish", function() {
                        fs.existsSync(s) ? t(s) : n(new Error("Unknown Error downloading '" + i + "'."))
                    }).on("error", function(e) {
                        n(e)
                    }), a = 0, (o = new XMLHttpRequest).open("GET", i, !0), o.onerror = function(e) {
                        n(new Error("Network request failed."))
                    }, o.ontimeout = function(e) {
                        n(new Error("Network request failed."))
                    }, o.onprogress = function(e) {
                        var t;
                        o.response && (r.push(new Buffer(new Uint8Array(o.response.slice(a)))), a = o.response.length || o.response.byteLength || 0), t = e.lengthComputable ? e.total : 1e7 * Math.max(1, Math.floor(e.loaded / 1e7) + 1), l && l({
                            loaded: e.loaded,
                            total: t,
                            percentage: e.loaded / t * 100
                        })
                    }, o.onload = function(e) {
                        var t;
                        4 === o.readyState && (200 === o.status ? (l && l({
                            loaded: e.loaded,
                            total: e.total,
                            percentage: 100
                        }), a < (o.response.length || o.response.byteLength || 0) && (t = 0 == a ? o.response : o.response.slice(a), r.push(new Buffer(new Uint8Array(t)))), r.push(null)) : (r.push(null), n(new Error(o.status))))
                    }, o.responseType = "arraybuffer", o.send())
                })
            })
        }
    },
    Promise, Promise = Promise || require("promise"),
    fs = require("fs-extra"),
    rimraf = require("rimraf"),
    path = require("path"),
    stream = require("stream"),
    kmlGpxToGeojson = require("togeojson"),
    querystring = require("querystring"),
    dataUriToBuffer = require("data-uri-to-buffer"),
    geojson_normalize = require("geojson-normalize"),
    proj4 = require("proj4");
require("epsg.js")(proj4);
var unzipper = require("unzipper"),
    xmldom = require("xmldom"),
    DOMParser = xmldom.DOMParser,
    ase = require("ase-utils"),
    safeEval, safeEval;
safeEval = 15 <= parseFloat(csInterface.hostEnvironment.appVersion) ? require("safe-eval") : eval;
var copyStrToClipboard = function(e) {
        var t = document.createElement("input");
        document.body.appendChild(t), t.value = e, t.select(), document.execCommand("copy"), document.body.removeChild(t)
    },
    osIsWindows = function() {
        return "win32" == process.platform
    },
    getVersionStringFromManifest = function(e) {
        var t;
        try {
            t = fs.readFileSync(e, "utf8")
        } catch (e) {
            glLogger.log("getVersionStringFromManifest", e)
        }
        if (t) return getStrBetween(t, 'ExtensionBundleVersion="', '"')
    },
    getExtensionIdFromManifest = function(e) {
        var t;
        try {
            t = fs.readFileSync(e, "utf8")
        } catch (e) {
            glLogger.log("getExtensionIdFromManifest", e)
        }
        if (t) return getStrBetween(t, 'ExtensionBundleId="', '"')
    },
    getCEPCachePath = function() {
        var e = path.normalize(process.env.TEMP || ("darwin" == process.platform ? process.env.HOME + "/Library/Caches/CSXS" : "/var/local/Temp")),
            t = "AEFT_" + csInterface.hostEnvironment.appVersion + "_" + getExtensionIdFromManifest(GLdefaults.basePath + "CSXS" + path.sep + "manifest.xml") + ".main";
        return e + path.sep + "cep_cache" + path.sep + t + path.sep
    },
    gl = {
        engine: "cep",
        mapcompDefaultName: "Mapcomp 1",
        controllerMapcompDefaultName: "Controller 1",
        waterMaskMapcompDefaultName: "Water Mask Mapcomp 1",
        hostVersion: csInterface.hostEnvironment.appVersion,
        hostBgColor: csInterface.hostEnvironment.appSkinInfo.panelBackgroundColor.color,
        manifestVersion: getVersionStringFromManifest(GLdefaults.basePath + "CSXS" + path.sep + "manifest.xml"),
        CEPCachePath: getCEPCachePath(),
        maxVerticiesToDrawWithoutConfirmation: 2e4,
        maxFeaturesToDrawWithoutConfirmation: 200,
        maxCoordinatesForFeatureMergeWithoutConfirmation: 5e4,
        maxCoordinatesForFeatureSubtractWithoutConfirmation: 5e4,
        maxCoordinatesForPolygonMeshWithoutConfirmation: 5e4,
        maxFeaturesForFeatureMesh: 100,
        includeLayerStyleColorsForMapcompLabels: 15 <= parseFloat(csInterface.hostEnvironment.appVersion),
        userCanceledTaskErrorMessage: "user canceled task",
        styleInterfaceThumbnailCache: {},
        counters: {},
        links: {
            authErrorSupport: "https://aescripts.com/contact/?direct=1&sku=MBGL3-SUL&subject=User%20authentification%20Error&priority=1&dept=1&email=&message=User%20authentification%20Error:%20{err.message}",
            downloadsAndLiceses: "https://aescripts.com/downloadable/customer/products/",
            osmAttribution: "https://wiki.osmfoundation.org/wiki/Licence/Licence_and_Legal_FAQ#What_do_you_mean_by_.22Attribution.22.3F",
            purchaseGEOlayers: "https://aescripts.com/geolayers",
            purchaseGEOlayersMapdata: "https://aescripts.com/geolayersmapdata",
            purchaseMaptilerMapdata: "https://www.maptiler.com/cloud/geolayers/",
            maptilerLogo: "https://geolayers3-v2-dev.web.app/assets/maptiler-logo-light.svg"
        },
        sourceReqL: 3e3,
        routeReqL: 20,
        defaultSimplificationQuality: 1,
        maxCoordinatesForPointsInsidePolygonsWithoutConfirmation: 25e7,
        prefsToSaveInProject: ["sortMapcompsType", "drawingGlobalDrawInsideMapcomp", "drawingGlobalAutoStrokeWidth", "drawingGlobalSimplify", "drawingGlobalSimplifyByZoomRange", "drawingGlobalIndividualLayers", "drawingGlobalUseLinkedMaster", "labelingGlobalUseLinkedMaster", "finalizationBaseSampleRate"],
        additionalMapcompLabelNameSubstitutions: []
    };
angular.extend(gl, GLdefaults);
var customStyleInterfaces = [],
    getCustomRequestHeadersByUrl = function(e) {
        return -1 < e.toLowerCase().indexOf("maptiler") ? {
            "X-Geolayers-Version": "3." + gl.manifestVersion
        } : void 0
    },
    createUserDirectory = function() {
        var e = [gl.userPath + "tiles", gl.userPath + "scripts"];
        return Promise.all(e.map(function(a) {
            return new Promise(function(t, r) {
                fs.ensureDir(a, function(e) {
                    e ? r(e) : t(a)
                })
            })
        })).then(function(e) {
            return getFilesInDirectory(gl.basePath + "support_files" + path.sep + "scripts", /\.jsx|jsxbin$/, !0).forEach(function(t) {
                var r = gl.userPath + "scripts" + path.sep + path.basename(t);
                fs.access(r, function(e) {
                    e && fs.copy(t, r)
                })
            }), Promise.resolve()
        })
    },
    loadAdditionalMapcompLabelNameSubstitutions = function() {
        return new Promise(function(e) {
            preferences.additionalMapcompLabelNameSubstitutionsFiles.length ? Promise.all(preferences.additionalMapcompLabelNameSubstitutionsFiles.map(function(e) {
                return new Promise(function(t) {
                    fileImport.require("valueMap", void 0, e).then(function(e) {
                        e.valueMap && e.valueMap.length && (gl.additionalMapcompLabelNameSubstitutions = gl.additionalMapcompLabelNameSubstitutions.concat(e.valueMap)), t()
                    }).catch(function(e) {
                        glLogger.log("loadAdditionalMapcompLabelNameSubstitutions", e), t()
                    })
                })
            })).then(e).catch(e) : e()
        })
    },
    getFileInDirectory = function(e, t) {
        var r;
        return function e(t, r, a) {
            if (fs.existsSync(t))
                for (var o = fs.readdirSync(t), n = 0; n < o.length; n++) {
                    var i = path.join(t, o[n]);
                    fs.lstatSync(i).isDirectory() ? e(i, r, a) : r.test(i) && a(i)
                } else glLogger.log("no dir ", t)
        }(e, t, function(e) {
            r = e
        }), r
    },
    getFilesInDirectory = function(e, t, l) {
        var r = [];
        return function e(t, r, a) {
            if (fs.existsSync(t))
                for (var o = fs.readdirSync(t), n = 0; n < o.length; n++) {
                    var i, s = path.join(t, o[n]);
                    try {
                        i = fs.lstatSync(s)
                    } catch (e) {}
                    i && (i.isDirectory() ? l || e(s, r, a) : r && !r.test(s) || a(s))
                } else glLogger.log("no dir ", t)
        }(e, t, function(e) {
            r.push(e)
        }), r
    },
    getDirFiles = function(e, t) {
        return getFilesInDirectory(e, void 0, t)
    },
    getMatchingDirFiles = function(e, t) {
        return getDirFiles(e).filter(function(e) {
            return t.test(e)
        })
    },
    shortenPath = function(e, t) {
        if (!e || e.length < t) return e;
        var r = e,
            a = path.parse(r);
        return a && (r = a.dir.substr(0, t - 3 - a.base.length) + "..." + path.sep + a.base), r
    },
    pathToUri = function(e) {
        return encodeURI("file:///" + replaceAll(e, path.sep, "/"))
    },
    fileUriToPath = function(e) {
        return e.replace("file:///", "").split("/").join(path.sep)
    },
    resolveGeolayersUri = function(e) {
        return "string" == typeof e && 0 === e.indexOf("geolayers://") ? pathToUri(gl.userPath) + e.replace("geolayers://", "") : e
    },
    getTilesPath = function() {
        if (preferences.saveTilesInProjectDirectory) {
            var e = hostInterfaceAE.getCurrentProjectPath();
            if (e) return path.dirname(e) + path.sep + "GEOlayers 3 render" + path.sep
        }
        return preferences.tilesPath || gl.userPath + "tiles" + path.sep
    },
    promiseSerial = function(e) {
        return e.reduce(function(e, t) {
            return e.then(function(e) {
                return t().then(Array.prototype.concat.bind(e))
            })
        }, Promise.resolve([]))
    };

function parseJwt(e) {
    var t = e.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(t))
}
var isCtrlOrMetaKeypressed = function(e) {
        return e && (e.ctrlKey || e.metaKey)
    },
    factorizeValue = function(e, t) {
        return t * (isCtrlOrMetaKeypressed(e) ? .1 : 1) * (e.shiftKey ? 3 : 1)
    },
    getFullBounds = function(e) {
        return [-180, -85.051129, 180, 85.051129]
    },
    preferences = {
        GL3jsonType: "preferences",
        showTooltips: !0,
        syncMapviewGlobally: !0,
        forceFirstSimplificationForAnimatedSnappedLayer: !1,
        maxCoordinatePercentagesForAnimatedShapeLayer: 5e3,
        maxCoordinatesForAnimatedSnappedLayer: 5e3,
        maxCoordinatesForAnimatedSnappedLayerRoving: 750,
        drawingGlobalDrawInsideMapcomp: !1,
        drawingGlobalAutoStrokeWidth: !0,
        drawingGlobalSimplify: !0,
        drawingGlobalSimplifyByZoomRange: !0,
        drawingGlobalIndividualLayers: !1,
        drawingGlobalAutoChangeRenderer: !0,
        drawingMaterialOptionCastsShadows: !1,
        drawingMaterialOptionAcceptsShadows: !1,
        drawingDashThreshold: 1,
        drawingGlobalUseLinkedMaster: !1,
        drawingGlobalDateBorderCopy: !0,
        drawingGlobalLockLayerTransforms: !1,
        labelingGlobalUseLinkedMaster: !1,
        prefsToSaveInProject: [],
        featureAnimationDuration: 10,
        rotateAlongPathSmoothing: .3,
        smoothenView: !0,
        smoothenViewEaseIn: 50,
        smoothenViewEaseOut: 40,
        mapcompLabelsSaveFrameBuffer: .06,
        mapcompLabelsBlendoutDurationThrashhold: 1.75,
        mapcompLabelsLabelBuffer: .02,
        mapcompLabelsSampleRateDur: .5,
        mapcompLabelsMaxMapcompLabelsToAdd: 50,
        defaultLanguage: {
            id: 49,
            name: "English - United States",
            ISO639: "en",
            IETFBCP47: "en-US",
            units: "mi"
        },
        startPaths: {},
        maxRecentProjects: 10,
        sampleProjectsPath: gl.userPath + "sampleProjects" + path.sep,
        showProjectsOnLaunch: !0,
        saveTilesInProjectDirectory: !1,
        tilesPath: gl.userPath + "tiles" + path.sep,
        finalizationBaseSampleRate: 3,
        mapcompLabelNameSubstitutions: [],
        additionalMapcompLabelNameSubstitutionsFiles: [],
        hideDefaultStyleInterfacesIds: ["wmsk", "wmskNe", "ras1", "near", "seaml1", "matrs3", "omtsat1", "omtsat256"],
        useSystemColorPicker: !1,
        osmApiCalcBoundariesMesh: !1,
        lockMapcompLabelLayers: !0,
        onlineSearchIncludeNEdata: !0,
        maxImportFileSize: 1e8,
        showSelectedMapcompViewInMainUIMap: !1,
        finalizeOnlyWorkArea: !1,
        allowHints: !0,
        sortMapcompsType: "linked",
        customDefaultLabelTemplatesPath: "",
        useCustomDefaultLabels: !1,
        tileMergerMaxTilesAtATime: 32,
        maxTilesForFinalization: 1e3,
        additionalCustomStyleInterfacesPath: "",
        preloadSearchFeatures: !0,
        activeOnlineSearchApis: [{
            name: "naturalEarth",
            options: {
                maxSearchResults: 8,
                innerBoundsFeature: !0,
                innerStatesFeature: !0,
                geocode: !0,
                reverse: !0
            }
        }, {
            name: "nominatim",
            options: {
                maxSearchResults: 8,
                geocode: !0,
                reverse: !1
            }
        }, {
            name: "browserDownload",
            options: {
                maxSearchResults: 3,
                geocode: !0
            }
        }, {
            name: "gitHub",
            options: {
                maxSearchResults: 10,
                geocode: !0,
                url: "https://github.com/GEOlayers/geodata",
                branch: "main"
            }
        }, {
            name: "maptiler",
            options: {
                maxSearchResults: 8,
                geocode: !1,
                reverse: !0
            }
        }],
        showSearchFeaturesOnHover: !0,
        maxArrayLenghtToDisplayInFeatureProperties: 1e3,
        removeSymbolLayersOfMapboxStylesOnImport: !1,
        jsxFilePaths: [gl.userPath + "scripts"],
        includeJsxFilesInProjectDir: !0,
        overpassMaxElementNrToParse: 4e5,
        overpassCachePath: gl.userPath + "overpassCache" + path.sep,
        overpassPlaceTilesCachePath: gl.userPath + "overpassPlacesCache" + path.sep,
        naturalEarthShpCachePath: gl.userPath + "naturalEarthShp" + path.sep,
        checkForMapdataSubscription: !0,
        maxGeojsonFilesToLoadOnOpeningProject: 10,
        lottieAnimations: !0,
        showPromptToCompleteFeatureDataForLabelTemplate: !0,
        defaultMapcompWidth: 1920,
        defaultMapcompHeight: 1080,
        defaultMapcompFrameRate: 25,
        defaultMapcompDuration: 30,
        geojsonFilePaths: [],
        maptilerApiKey: "",
        keepLabelInterfaceDataApiOnChange: !0,
        useTopoSimplificationIfPossible: !1,
        simplificationZoomOffset: 0,
        showBboxOnPreviewMap: !1,
        promptFeatureAnimationDurationBeforeAction: !0,
        curDiagramInstantPreview: !0,
        renderPathMode: {
            name: "relative",
            displayName: "Relative Path"
        },
        relativeRenderPath: "/Render",
        absolutePath: "",
        createRelativeRenderPath: !0,
        pickupShapeLayerFeaturesBezierQuality: 75,
        routingIncludeManeuverPoints: !1,
        allwaysPurgeUndoCache: !1
    },
    defaultPreferences = JSON.parse(JSON.stringify(preferences)),
    whichPrefsToSaveInProject = function() {
        return gl.prefsToSaveInProject.forEach(function(e) {
            var t = preferences.prefsToSaveInProject.indexOf(e); - 1 < t && preferences.prefsToSaveInProject.splice(t, 1)
        }), gl.prefsToSaveInProject.concat(preferences.prefsToSaveInProject || [])
    },
    downloadFile = function(e, t, r) {
        return xhrDownloader.download(e, t, r)
    },
    cancelBubble = function(e) {
        e && (e.cancelBubble = !0, e.stopPropagation && e.stopPropagation())
    },
    substituteName = function(e, t) {
        for (var r = 0; r < t.length; r++)
            if (e == t[r].inV) return t[r].outV;
        return null
    };

function promiseTimeout(e, a) {
    var o;
    return new Promise(function(t, r) {
        o = setTimeout(function() {
            r(new Error("promise timed out"))
        }, a), e.then(function(e) {
            t(e), o && clearTimeout(o)
        }).catch(function(e) {
            r(e), o && clearTimeout(o)
        })
    })
}

function fetchJson(r, a) {
    return new Promise(function(t, e) {
        fetch(r, a).then(function(e) {
            return e.json()
        }).then(function(e) {
            t(e)
        }).catch(e)
    })
}
var licensingOptions = {
        advancedData: !1,
        styleSourceVars: {}
    },
    fileImport = function() {
        var d = {
            image: ["png", "jpeg", "jpg", "webp"],
            colors: ["ase", "png", "jpeg", "jpg", "json", "csv", "tsv"],
            geojson: ["json", "geojson", "kml", "shp", "gpx", "tcx", "csv", "tsv", "zip"],
            styleInterface: ["json"],
            styleInterfaceSet: ["json"],
            drawingOptionsSet: ["json"],
            preferences: ["json"],
            text: ["jsx", "js", "txt"],
            csvdata: ["csv", "tsv"],
            description: ["jsx", "js"],
            valueMap: ["json", "csv", "tsv"],
            json: ["json"]
        };
        15 <= parseFloat(gl.hostVersion) && d.geojson.push("kmz");

        function o(p, n) {
            n instanceof Array || (n = [n]);
            var c = path.extname(p.name.split("?")[0]).toLowerCase().replace(".", "") || "json";
            return p.size && p.size > preferences.maxImportFileSize ? Promise.reject(new Error("File is too large.")) : new Promise(function(e, t) {
                Promise.all(n.map(function(l) {
                    return new Promise(function(n, r) {
                        if (-1 == (d[l] || ["json"]).indexOf(c)) n(new Error("No " + S[l] || l + " can be imported from ." + c + " files"));
                        else {
                            var t, e, a = c;
                            switch (-1 < d.image.indexOf(c) && (a = "image"), l) {
                                case "colors":
                                    switch (a) {
                                        case "ase":
                                            m(p, "arrayBuffer").then(function(e) {
                                                try {
                                                    n(mapStyler.getColorsFromAseObj(ase.decode(new Buffer(e))))
                                                } catch (e) {
                                                    n(e)
                                                }
                                            }).catch(n);
                                            break;
                                        case "csv":
                                            m(p).then(function(e) {
                                                n(e.split(",").map(function(e, t) {
                                                    return {
                                                        name: "Color " + String(t + 1),
                                                        color: colorLogic.normalizeColor(e.trim())
                                                    }
                                                }))
                                            }).catch(n);
                                            break;
                                        case "tsv":
                                            m(p).then(function(e) {
                                                n(e.split("\t").map(function(e) {
                                                    return {
                                                        name: "Color " + String(index + 1),
                                                        color: colorLogic.normalizeColor(e.trim())
                                                    }
                                                }))
                                            }).catch(n);
                                            break;
                                        case "image":
                                            m(p, "dataUrl").then(function(e) {
                                                colorLogic.getDataUrlColors(e).then(n).catch(n)
                                            }).catch(n);
                                            break;
                                        case "json":
                                            m(p).then(u).then(function(e) {
                                                switch (e.GL3jsonType) {
                                                    case "styleInterface":
                                                        mapboxGlTileRenderer.getStyleInterfaceImageColors(e).then(n).catch(n);
                                                        break;
                                                    case "drawingOptionsSet":
                                                        var t = drawingOptionHelpers.getColors(e.drawingOptionsSet);
                                                        t.length ? n(t) : n(new Error("shape layer styles contain no colors."));
                                                        break;
                                                    default:
                                                        n(new Error(".Json doesn't contain color data."))
                                                }
                                            }).catch(n);
                                            break;
                                        default:
                                            n(new Error("No colors can be imported from " + a + " ." + c + " files"))
                                    }
                                    break;
                                case "image":
                                    m(p, "dataUrl").then(n).catch(n);
                                    break;
                                case "geojson":
                                    switch (a) {
                                        case "geojson":
                                            m(p).then(u).then(function(e) {
                                                n(geojsonHelpers.importNormalization(e, p.name))
                                            }).catch(n);
                                            break;
                                        case "json":
                                            m(p).then(u).then(function(e) {
                                                geojsonHelpers.isFeature(e) || geojsonHelpers.isFeaturecollection(e) ? n(geojsonHelpers.importNormalization(e, p.name)) : n(new Error("No geospatial data in json."))
                                            }).catch(n);
                                            break;
                                        case "csv":
                                            m(p).then(function(e) {
                                                csv2geojson.csv2geojson(e, {
                                                    delimiter: ","
                                                }, function(e, t) {
                                                    var r, a;
                                                    e ? n(new Error(e instanceof Array ? e.map(function(e) {
                                                        return e.message
                                                    }).join("; ") : e && e.message)) : (geojsonHelpers.trimPropertyNames(t), geojsonHelpers.parsePropertyStrings(t), r = geojsonHelpers.featuresToLine(t.features), geojsonHelpers.findTimingProperty(r), geojsonHelpers.renameFeature(t, "Points"), a = turf.featureCollection([t, r]), n(geojsonHelpers.importNormalization(a, p.name)))
                                                })
                                            }).catch(n);
                                            break;
                                        case "tsv":
                                            m(p).then(function(e) {
                                                csv2geojson.csv2geojson(e, {
                                                    delimiter: "\t"
                                                }, function(e, t) {
                                                    var r, a;
                                                    e ? n(new Error(e instanceof Array ? e.map(function(e) {
                                                        return e.message
                                                    }).join("; ") : e && e.message)) : (geojsonHelpers.trimPropertyNames(t), geojsonHelpers.parsePropertyStrings(t), r = geojsonHelpers.featuresToLine(t.features), geojsonHelpers.findTimingProperty(r), geojsonHelpers.renameFeature(t, "Points"), a = turf.featureCollection([t, r]), n(geojsonHelpers.importNormalization(a, p.name)))
                                                })
                                            }).catch(n);
                                            break;
                                        case "gpx":
                                            m(p).then(function(e) {
                                                var t = (new DOMParser).parseFromString(e, "text/xml");
                                                (e = kmlGpxToGeojson.gpx(t)) && e.features && e.features.length ? (geojsonHelpers.addPropSequenceTimePercentagesProp(e, "coordTimes"), n(geojsonHelpers.importNormalization(e, p.name))) : n(new Error("gpx couldn't be parsed"))
                                            }).catch(n);
                                            break;
                                        case "tcx":
                                            m(p).then(function(e) {
                                                var t = (new DOMParser).parseFromString(e, "text/xml");
                                                (e = tcx(t)) ? (geojsonHelpers.addPropSequenceTimePercentagesProp(e, "coordTimes"), n(geojsonHelpers.importNormalization(e, p.name))) : n(new Error("tcx couldn't be parsed"))
                                            }).catch(n);
                                            break;
                                        case "kml":
                                            m(p).then(function(e) {
                                                var t = (new DOMParser).parseFromString(e, "text/xml");
                                                (e = kmlGpxToGeojson.kml(t)) && e.features && e.features.length ? n(geojsonHelpers.importNormalization(e, p.name)) : n(new Error("gpx couldn't be parsed"))
                                            }).catch(n);
                                            break;
                                        case "kmz":
                                            var o, i = new stream.Readable({
                                                read: function() {}
                                            });
                                            i.pipe(unzipper.ParseOne(/\.kml$/)).on("data", function(e) {
                                                o += e
                                            }).on("end", function() {
                                                var e = (new DOMParser).parseFromString(o, "text/xml"),
                                                    t = kmlGpxToGeojson.kml(e);
                                                t && t.features && t.features.length ? n(geojsonHelpers.importNormalization(t, p.name)) : n(new Error("gpx couldn't be parsed"))
                                            }).on("error", function(e) {
                                                r(e)
                                            }), m(p, "arrayBuffer").then(function(e) {
                                                i.push(new Buffer(e)), i.push(null)
                                            }).catch(n);
                                            break;
                                        case "zip":
                                            m(p, "arrayBuffer").then(shp).then(function(e) {
                                                e instanceof Array && (e = turf.featureCollection(e)), n(geojsonHelpers.importNormalization(e, p.name))
                                            }).catch(n);
                                            break;
                                        case "shp":
                                            p.path ? (t = path.dirname(p.path) + path.sep + path.basename(p.path, ".shp"), (e = ["shp", "dbf", "prj", "cpg"].filter(function(e) {
                                                return !fs.existsSync(t + "." + e)
                                            })).length ? n(new Error("Files are missing in the same directory as your .shp file (" + e.map(function(e) {
                                                return path.basename(p.path, ".shp") + "." + e
                                            }).join(", ") + ") Please pack your .shp and at least a .dbf file into a .zip and try to import the zip file.")) : shp(path.dirname(p.path) + path.sep + path.basename(p.path, ".shp")).then(function(e) {
                                                e instanceof Array && (e = turf.featureCollection(e)), n(geojsonHelpers.importNormalization(e, p.name))
                                            }).catch(n)) : n(new Error("Please pack your .shp and .dbf file into a .zip and try to import the zip file."))
                                    }
                                    break;
                                case "styleInterface":
                                    m(p).then(u).then(function(e) {
                                        switch (e.GL3jsonType) {
                                            case "styleInterface":
                                                n(e);
                                                break;
                                            default:
                                                var t = (t = compatibilityV2.serverProfile2StyleInterface(e)) || mapStyler.getStaticStyleInterfaceFromStyle(e, preferences.removeSymbolLayersOfMapboxStylesOnImport);
                                                n(t || new Error(".Json doesn't contain Map Imagery Styles."))
                                        }
                                    }).catch(n);
                                    break;
                                case "styleInterfaceSet":
                                    m(p).then(u).then(function(e) {
                                        switch (e.GL3jsonType) {
                                            case "styleInterfaceSet":
                                                n(e);
                                                break;
                                            case "styleInterface":
                                                n({
                                                    GL3jsonType: "styleInterfaceSet",
                                                    styleInterfaces: [e]
                                                });
                                                break;
                                            default:
                                                var t = (t = compatibilityV2.serverProfile2StyleInterface(e)) || mapStyler.getStaticStyleInterfaceFromStyle(e, preferences.removeSymbolLayersOfMapboxStylesOnImport);
                                                n(t ? {
                                                    GL3jsonType: "styleInterfaceSet",
                                                    styleInterfaces: [t]
                                                } : new Error(".Json doesn't contain Map Imagery Styles."))
                                        }
                                    }).catch(n);
                                    break;
                                case "drawingOptionsSet":
                                    m(p).then(u).then(function(e) {
                                        switch (e.GL3jsonType) {
                                            case "drawingOptionsSet":
                                                n(e);
                                                break;
                                            default:
                                                var t = compatibilityV2.drawingOptionsExport2DrawingOptions(e);
                                                n(t || new Error(".Json doesn't contain Shape Layer Styles."))
                                        }
                                    }).catch(n);
                                    break;
                                case "preferences":
                                    m(p).then(u).then(function(e) {
                                        switch (e.GL3jsonType) {
                                            case "preferences":
                                                n(e);
                                                break;
                                            default:
                                                n(new Error(".Json doesn't contain Preferences."))
                                        }
                                    }).catch(n);
                                    break;
                                case "text":
                                    m(p).then(function(e) {
                                        n(e)
                                    }).catch(n);
                                    break;
                                case "description":
                                    m(p).then(function(e) {
                                        var t = "";
                                        if (e.indexOf("/*") < 3 && 0 < e.indexOf("*/")) t = getStrBetween(e, "/*", "*/");
                                        else
                                            for (var r = e.split("\n"), a = 0, o = r[a].trim(), t = ""; o.length && 0 == o.indexOf("//");) t = t + o.replace("//", "") + "\n", o = r[++a].trim();
                                        n((t || "").trim())
                                    }).catch(n);
                                    break;
                                case "csvdata":
                                    switch (a) {
                                        case "csv":
                                            m(p).then(function(e) {
                                                try {
                                                    n(parseCsvStr(e, void 0, !0))
                                                } catch (e) {
                                                    n(e)
                                                }
                                            }).catch(n);
                                            break;
                                        case "tsv":
                                            m(p).then(function(e) {
                                                try {
                                                    n(parseCsvStr(e, "\t", !0))
                                                } catch (e) {
                                                    n(e)
                                                }
                                            }).catch(n)
                                    }
                                    break;
                                case "valueMap":
                                    function s(e) {
                                        return {
                                            GL3jsonType: "valueMap",
                                            valueMap: e.map(function(e) {
                                                return {
                                                    inV: e[0],
                                                    outV: e[1]
                                                }
                                            })
                                        }
                                    }
                                    switch (a) {
                                        case "json":
                                            m(p).then(function(e) {
                                                try {
                                                    var t = JSON.parse(e);
                                                    "valueMap" === t.GL3jsonType ? n(t) : r(new Error("Wrong Data inside json."))
                                                } catch (e) {
                                                    n(e)
                                                }
                                            }).catch(n);
                                            break;
                                        case "csv":
                                            m(p).then(function(e) {
                                                try {
                                                    var t = parseCsvStr(e, void 0, !0);
                                                    n(s(t))
                                                } catch (e) {
                                                    n(e)
                                                }
                                            }).catch(n);
                                            break;
                                        case "tsv":
                                            m(p).then(function(e) {
                                                try {
                                                    var t = parseCsvStr(e, "\t", !0);
                                                    n(s(t))
                                                } catch (e) {
                                                    n(e)
                                                }
                                            }).catch(n)
                                    }
                                    break;
                                case "json":
                                    switch (a) {
                                        case "json":
                                            m(p).then(function(e) {
                                                try {
                                                    var t = JSON.parse(e);
                                                    n(t)
                                                } catch (e) {
                                                    n(e)
                                                }
                                            }).catch(n)
                                    }
                                    break;
                                default:
                                    n(new Error("Require Type " + S[l] || l + " not supported"))
                            }
                        }
                    })
                })).then(function(r) {
                    r.forEach(function(e, t) {
                        var r;
                        e instanceof Error || p.path && (r = e, geojsonHelpers.isGeoJson(e) && (e.properties = e.properties || {}, r = e.properties), isHttpLink(p.path) ? r.GEOlayersSrcUrl = p.path : r.GEOlayersSrcFile = p.path, r.GEOlayersSrcRequireType = n[t])
                    });
                    var a = {},
                        o = [];
                    1 < n.length ? (n.forEach(function(e, t) {
                        r[t] instanceof Error ? o.push(r[t]) : a[e] = r[t]
                    }), a.errors = o, r.length == o.length ? t(o) : e(a)) : (r[0] instanceof Error ? t : e)(r[0])
                }).catch(t)
            })
        }

        function a(r, a, i) {
            return a instanceof Array || (a = [a]), new Promise(function(e, t) {
                Promise.all(r.map(function(r) {
                    return r instanceof Error ? Promise.resolve(r) : new Promise(function(t, e) {
                        o(r, a).then(function(e) {
                            t(e)
                        }).catch(function(e) {
                            t(e instanceof Array && 1 < e.length ? new Error("No " + a.map(function(e) {
                                return S[e] || e
                            }).join(" or ") + " could be imported from File " + r.name) : e instanceof Array ? e[0] : e)
                        })
                    })
                })).then(function(a) {
                    var o, n;
                    i ? (o = {
                        files: [],
                        data: [],
                        errors: []
                    }, n = [], r.forEach(function(e, t) {
                        var r = a[t];
                        o.files[t] = e, r instanceof Error ? n.push(r) : e instanceof Error ? n.push(e) : o.data[t] = r
                    }), o.errors = n, a.length == n.length ? t(1 < n.length ? new Error("No require Type could be imported from all Files") : n[0]) : e(o)) : (a[0] instanceof Error ? t : e)(a[0])
                }).catch(t)
            })
        }

        function g(e, t) {
            return e = resolveGeolayersUri(e), new Promise(function(t, r) {
                var a = new XMLHttpRequest;
                a.open("GET", e), a.responseType = "blob", a.addEventListener("load", function(e) {
                    4 === a.readyState ? t(a.response) : r(new Error("xhr finished with readyState " + String(a.readyState)))
                }), a.addEventListener("error", function(e) {
                    r(new Error("file not found or can't be read"))
                }), a.send()
            })
        }

        function h(e) {
            return e.originalEvent && e.originalEvent.dataTransfer && e.originalEvent.dataTransfer.files || e.dataTransfer && e.dataTransfer.files || []
        }

        function y(e, t, r) {
            return e.lastModifiedDate = new Date, e.name = t, r && (e.path = r), e
        }

        function n(u, m, f) {
            return u instanceof Array || (u = [u]), new Promise(function(t, e) {
                var r;
                if (f instanceof Array || "string" == typeof f) r = f instanceof Array ? f : [f], Promise.all(r.map(function(r) {
                    return new Promise(function(t, e) {
                        g(r).then(function(e) {
                            t(y(e, path.basename(r), r))
                        }).catch(t)
                    })
                })).then(t).catch(t);
                else if (f && h(f).length) {
                    var a = h(f);
                    if (m)
                        for (var o, n = [], i = 0; o = a[i]; i++) n.push(o);
                    else var n = [a[0]];
                    t(n)
                } else {
                    var s = [],
                        l = [];
                    switch (u.forEach(function(e) {
                            (d[e] || ["json"]).forEach(function(e) {
                                -1 == s.indexOf(e) && s.push(e)
                            }), l.push(S[e] || e)
                        }), l.length) {
                        case 0:
                            c = "";
                            break;
                        case 1:
                            c = " " + l[0] + " ";
                            break;
                        case 2:
                            c = " " + l.join(" or ") + " ";
                            break;
                        default:
                            var p = l.splice(l.length - 1, 1)[0],
                                c = " " + l.join(" , ") + " or " + p + " "
                    }
                    isCtrlOrMetaKeypressed(f) ? modalsControllerScope().editData({
                        Url: ""
                    }, "File Import", "Please type in an url to " + c + "data (" + s.map(function(e) {
                        return e
                    }).join(", ") + ").", "Cancel", "Import").then(function(e) {
                        Promise.all([e.Url].map(function(r) {
                            return new Promise(function(t, e) {
                                g(r).then(function(e) {
                                    t(y(e, path.basename(r), r))
                                }).catch(t)
                            })
                        })).then(t).catch(t)
                    }).catch(e) : AEfilePickerPromise("Please select a " + c + "file (" + s.map(function(e) {
                        return "." + e
                    }).join(", ") + ")", s, m, u.join("_")).then(function(e) {
                        Promise.all((m ? e : [e]).map(function(r) {
                            return new Promise(function(t, e) {
                                -1 < r.indexOf("#") ? t(new Error("# character is not allowed in file paths.")) : g(r).then(function(e) {
                                    t(y(e, path.basename(r), r))
                                }).catch(t)
                            })
                        })).then(t).catch(t)
                    }).catch(e)
                }
            })
        }

        function t(t, r, e) {
            return "string" == typeof r && (e = r, r = !1), n(t, r, e).then(function(e) {
                return a(e, t, r)
            })
        }
        var S = {
                image: "Image",
                colors: "Colors",
                geojson: "Geospatial Data",
                styleInterface: "Map Imagery Style",
                drawingOptionsSet: "Shape Layer Styles",
                preferences: "Preferences",
                text: "Text",
                csvdata: "Spreadsheet Data",
                description: "Description",
                valueMap: "Dictionary",
                json: "JSON Data"
            },
            u = function(r) {
                return new Promise(function(e, t) {
                    try {
                        e(JSON.parse(r))
                    } catch (e) {
                        t(e)
                    }
                })
            },
            m = function(o, n) {
                return new Promise(function(t, e) {
                    var r = new FileReader,
                        a = setTimeout(function() {
                            t(new Error("File import timed out"))
                        }, 15e3);
                    switch (r.onload = function(e) {
                            clearTimeout(a), t(e.target.result)
                        }, r.onerror = function(e) {
                            clearTimeout(a), t(e)
                        }, r.onabort = function(e) {
                            clearTimeout(a), t(e)
                        }, n) {
                        case "arrayBuffer":
                            r.readAsArrayBuffer(o);
                            break;
                        case "dataUrl":
                            r.readAsDataURL(o);
                            break;
                        case "binaryString":
                            r.readAsBinaryString(o);
                            break;
                        default:
                            r.readAsText(o)
                    }
                })
            },
            r = function(e) {
                return geojsonHelpers.isGeoJson(e) && (e = e.properties), !!(e && e.GEOlayersSrcRequireType && e.GEOlayersSrcUrl && e.GEOlayersSrcUrl.length)
            };
        return {
            require: t,
            getFileObjs: n,
            requireDataTypeFromFiles: a,
            fileExtensionsByRequireType: d,
            canUpdateFromSrcUrl: r,
            updateFromSrcUrl: function(e) {
                return r(e) ? (geojsonHelpers.isGeoJson(e) && (e = e.properties), t(e.GEOlayersSrcRequireType, e.GEOlayersSrcUrl)) : Promise.resolve(e)
            },
            getSrcUrl: function(e) {
                return geojsonHelpers.isGeoJson(e) && (e = e.properties), e && e.GEOlayersSrcRequireType && e.GEOlayersSrcUrl || ""
            }
        }
    }(),
    fileExport = function() {
        function l(a, e) {
            return new Promise(function(t, r) {
                fs.outputFile(a, angular.toJson(e), function(e) {
                    e ? r(e) : t(a)
                })
            })
        }

        function p(a, e, o) {
            return new Promise(function(t, r) {
                fs.outputFile(a, stringifyCsvRows(e, o || ","), function(e) {
                    e ? r(e) : t(a)
                })
            })
        }
        var o = {
                image: "png",
                colors: "json",
                geojson: "geojson",
                styleInterface: "json",
                styleInterfaceSet: "json",
                drawingOptionsSet: "json",
                preferences: "json",
                csvdata: "csv",
                tsvdata: "tsv",
                text: "txt",
                valueMap: "json"
            },
            c = {
                image: "Image",
                colors: "Colors",
                geojson: "Geospatial Data",
                styleInterface: "Map Imagery Style",
                styleInterfaceSet: "Map Imagery Styles",
                drawingOptionsSet: "Shape Layer Styles",
                preferences: "Preferences",
                csvdata: "Spreadsheet Data",
                tsvdata: "Spreadsheet Data",
                text: "Text",
                valueMap: "Dictionary"
            };
        return {
            do: function(i, a, s) {
                return new Promise(function(r, n) {
                    !s && o[i.GL3jsonType] ? s = i.GL3jsonType : !s && geojsonHelpers.isFeature(i) || geojsonHelpers.isFeaturecollection(i) ? s = "geojson" : !s && i instanceof Array && i[0] instanceof Array ? s = "csvdata" : s || "string" != typeof i || (s = "text");
                    var e, t = o[s] || "json";
                    ((e = path.basename(a)) != a && -1 < a.indexOf(e) ? Promise.resolve(a) : AEsaveFilePickerPromise("Please select a location to export your " + c[s] + " (." + t + ").", (replaceAll(a, ".", "_") || "export") + "." + t, t, s)).then(function(e) {
                        switch (s) {
                            case "drawingOptionsSet":
                                t = !i.GL3jsonType && i instanceof Array ? {
                                    GL3jsonType: "drawingOptionsSet",
                                    drawingOptionsSet: i
                                } : i, l(e, t).then(r).catch(n);
                                break;
                            case "styleInterface":
                                i.GL3jsonType ? l(e, i).then(r).catch(n) : n(new Error("wrong data"));
                                break;
                            case "styleInterfaceSet":
                                "styleInterfaceSet" !== (t = !i.GL3jsonType && i instanceof Array ? {
                                    GL3jsonType: "styleInterfaceSet",
                                    styleInterfaces: i
                                } : i).GL3jsonType ? n(new Error("wrong data")) : l(e, t).then(r).catch(n);
                                break;
                            case "csvdata":
                                i instanceof Array && i[0] instanceof Array ? p(e, i).then(r).catch(n) : n(new Error("wrong data"));
                                break;
                            case "tsvdata":
                                i instanceof Array && i[0] instanceof Array ? p(e, i, "\t").then(r).catch(n) : n(new Error("wrong data"));
                                break;
                            case "text":
                                "string" != typeof i ? n(new Error("wrong data")) : (a = e, o = i, new Promise(function(t, r) {
                                    fs.outputFile(a, o, function(e) {
                                        e ? r(e) : t(a)
                                    })
                                }).then(r).catch(n));
                                break;
                            case "valueMap":
                                var t;
                                i instanceof Array ? l(e, t = {
                                    GL3jsonType: "valueMap",
                                    valueMap: i
                                }).then(r).catch(n) : n(new Error("wrong data"));
                                break;
                            default:
                                l(e, i).then(r).catch(n)
                        }
                        var a, o
                    }).catch(n)
                })
            }
        }
    }(),
    dataCache = function() {
        function l(e, t, r, a, o) {
            var n, i, s, l, p, c = (new Date).getTime();
            e.cacheTime = c, m["c" + t + a] = e, n = e, i = t, s = r, l = a, p = o, fileExport.do(JSON.parse(JSON.stringify(n)), p + i + "_" + l + "_" + String((new Date).getTime()) + "." + (s || "json")).then(function(t) {
                getFilesInDirectory(p, new RegExp(i + "_" + l + "_", "g"), !0).filter(function(e) {
                    return e != t
                }).forEach(function(e) {
                    try {
                        rimraf(e, function() {})
                    } catch (e) {}
                })
            }).catch(glLogger.log)
        }

        function p(a, o, p, c, u) {
            var e = m["c" + a + p];
            return e ? Promise.resolve(JSON.parse(JSON.stringify(e))) : new Promise(function(t, r) {
                var e, n, i, s, l;
                e = a, n = o, i = p, s = c, l = u, new Promise(function(t, r) {
                    var a = !0,
                        o = getFilesInDirectory(l, new RegExp(e + "_" + i + "_", "g"), !0);
                    o.length < 1 && (a = !1), o.forEach(function(e) {
                        var t = parseInt(e.substring(e.lastIndexOf("_") + 1, e.length).split(".")[0]),
                            r = (new Date).getTime();
                        t + s < r && (a = !1)
                    }), a ? fileImport.require(n, !1, o[0]).then(function(e) {
                        t(e)
                    }).catch(function(e) {
                        r(new Error("error importing cached file, clearing cache"));
                        try {
                            rimraf(o[0], function() {})
                        } catch (e) {}
                    }) : r(new Error("not cached"))
                }).then(function(e) {
                    m["c" + a + p] = e, t(e)
                }).catch(function(e) {
                    glLogger.error("dataCacheGetFromFile", e), r(e)
                })
            })
        }
        var m = {};
        return function(r, a, e) {
            var t, o, n, i = ((o = (t = e) && t.cachePath || void 0) instanceof Array && (o = o.reduce(function(e, t) {
                    return e && e[t] || null
                }, window)), o = o || gl.userPath + "cache" + path.sep),
                s = (n = e) && n.cachingTime || 2628e6;
            return {
                get: function(e) {
                    return p(r, a, e, s, i)
                },
                add: function(e, t) {
                    return l(e, r, a, t, i)
                },
                clear: function(e) {
                    getFilesInDirectory(i, new RegExp(r + "_" + e, "g"), !0).forEach(function(e) {
                        try {
                            rimraf(e, function() {})
                        } catch (e) {}
                    })
                }
            }
        }
    }(),
    overpass = function() {
        function n(n, o) {
            return n = r(n, o = o || {}), p.filter(function(e) {
                return e.query == n && "errored" != e.status
            })[0] ? (glLogger.log("pending query", l), new Promise(function(r, a) {
                var o = function() {
                    var e, t = getItemById(p, n, "query");
                    glLogger.log("pending query check", t.id), t && "errored" != t.status || (glLogger.log("pending query errored", t.id), a(new Error("pending query errored"))), "done" == t.status ? (glLogger.log("pending query resolved", t.id), r(JSON.parse(JSON.stringify(t.fc)))) : "pending" == t.status && (e = (new Date).getTime(), t.sentTime + t.waitDur + 1e3 * (c(t.query) + 5) < e ? (glLogger.log("pending query timed out", t.id), a(new Error("pending query timed out"))) : setTimeout(o, 1e3))
                };
                o()
            })) : new Promise(function(r, a) {
                l++, glLogger.log("fresh query", l), t(o.overpassUrl).then(function(e) {
                    var t = (new Date).getTime(),
                        r = Math.max(1, e.lastQueryTime + (e.queryWaitDur || 32e3) - t);
                    e.lastQueryTime = t + r;
                    var a = {
                        id: l,
                        query: n,
                        status: "pending",
                        sentTime: (new Date).getTime(),
                        waitDur: r
                    };
                    return p.push(a), promiseTimeout(u(n, o, e, r), a.waitDur + 1e3 * (c(a.query) + 5))
                }).then(function(e) {
                    var t = getItemById(p.filter(function(e) {
                        return "errored" !== e.status
                    }), n, "query");
                    t && "errored" !== t.status ? (glLogger.log("feature query done", t.id, t), t.status = "done", t.fc = e, r(e)) : a(new Error(t.error || "unknown error"))
                }).catch(function(e) {
                    var t = getItemById(p, n, "query");
                    t && (t.status = "errored", t.error = e && e.message || "unknown overpass server error", glLogger.log("feature query errored", t.id, t), glLogger.log("errored query to server", overpassServer)), a(e)
                })
            })
        }

        function e(e) {
            var t;
            return e = replaceAll(e = e.trim(), " ", ""), null !== (t = /(^relation|^rel|^way|^node|^r|^w|^n)([0-9]+)/.exec(e)) && 2 < t.length ? (0 === t[1].indexOf("r") ? t[1] = "rel" : 0 === t[1].indexOf("w") ? t[1] = "way" : t[1] = "node", [t[1], t[2]].join("")) : null
        }
        var i = dataCache("feature", "geojson", {
                cachingTime: 2628e6,
                cachePath: ["preferences", "overpassCachePath"]
            }),
            s = [{
                host: "https://overpass-api.de",
                url: "https://overpass-api.de/api/interpreter",
                lastQueryTime: 0
            }, {
                host: "https://overpass.kumi.systems",
                url: "https://overpass.kumi.systems/api/interpreter",
                lastQueryTime: 0
            }],
            l = 0,
            p = [],
            c = function(e) {
                return Math.max(5, parseInt(getStrBetween(e.toLowerCase(), "[timeout:", "]")))
            };

        function a(e, t) {
            return -1 < e.indexOf("{{bbox}}") && t && (e = replaceAll(e, "{{bbox}}", String(t[1]) + "," + String(t[0]) + "," + String(t[3]) + "," + String(t[2]))), e
        }
        var t = function(a) {
                return new Promise(function(t, r) {
                    if (a) {
                        var e = getItemById(s, a, url);
                        return e || (e = {
                            url: a,
                            lastQueryTime: 0
                        }, s.push(e)), t(e)
                    }
                    new Promise(function(r, o) {
                        var n = 0,
                            i = !1;
                        s.forEach(function(t, e) {
                            setTimeout(function() {
                                var a;
                                i || (a = t, new Promise(function(t, e) {
                                    var r = 0;
                                    fetch(a.host + "/api/status").then(function(e) {
                                        return e.text()
                                    }).then(function(e) {
                                        e.split("\n").forEach(function(e) {
                                            -1 < e.indexOf("Rate limit:") ? rateLimit = Number(e.split("Rate limit:")[1].trim()) : -1 < e.indexOf("slots available now") ? r = Number(e.split("slots")[0].trim()) : -1 < e.indexOf("slot available now") && (r = Number(e.split("slot")[0].trim()))
                                        }), rateLimit || (r = 99), t(r)
                                    }).catch(function(e) {
                                        t(0)
                                    })
                                }).then(function(e) {
                                    e ? (i = !0, r({
                                        availableSlots: e,
                                        overpassServer: t
                                    })) : ++n >= s.length && o(new Error("No overpass server available"))
                                }))
                            }, 1e3 * e)
                        })
                    }).then(function(e) {
                        glLogger.log("overpass server with available slots", e.availableSlots, e.overpassServer.host), t(e.overpassServer)
                    }).catch(function(e) {
                        r(new Error("No overpass server available: " + e.message))
                    })
                })
            },
            r = function(e, t) {
                t = t || {}, e = replaceAll(e, "[out:xml]", "[out:json]");
                var r = t.bbox || convertBBox.mapboxToGeoJSON(mainUiMap.getBounds());
                return e = a(e, r)
            },
            u = function(e, o, t, n) {
                return o = o || {}, new Promise(function(r, a) {
                    setTimeout(function() {
                        fetch(t.url, {
                            method: "post",
                            body: querystring.stringify({
                                data: e
                            }),
                            headers: {
                                Accept: "application/json",
                                "content-type": "application/x-www-form-urlencoded"
                            }
                        }).then(function(e) {
                            return e.json()
                        }).then(function(e) {
                            var t;
                            e.elements && 0 == e.elements.length && e.remark && -1 < e.remark.toUpperCase().indexOf("ERROR") && a(new Error(e.remark)), e.elements && 0 == e.elements.length && e.error && a(new Error("string" == typeof e.error ? e.error : e.error && e.error.message || "unknown overpass server error")), e.elements && e.elements.length > preferences.overpassMaxElementNrToParse ? a(new Error("Too much data to process. Open the preferences, ALT/OPT click the header to reveal hidden settings and increase 'Max Overpass elements to process'. Note that this can block your panel for quite a while.")) : (t = osmtogeojson(e, {
                                flatProperties: null == o.flatProperties || o.flatProperties
                            }), r(t))
                        }).catch(function(e) {
                            a(e)
                        })
                    }, n)
                })
            };
        return {
            getById: function(o) {
                return new Promise(function(r, a) {
                    (o = e(o)) || a(new Error("osm id invalid. must begin with 'node', 'way' or 'relation' followed by a number.")), i.get(o).then(function(e) {
                        1 == e.features.length ? r(e.features[0]) : 1 < e.features.length ? r(e) : (a(new Error("no Features in cached file")), i.clear(o))
                    }).catch(function(e) {
                        var t; - 1 < o.toUpperCase().indexOf("NODE") ? t = "[out:json][timeout:10];node(" + o.toUpperCase().replace("NODE", "") + ");out;" : -1 < o.toUpperCase().indexOf("WAY") ? t = "[out:json][timeout:30];way(" + o.toUpperCase().replace("WAY", "") + ");(._;>;);out;" : -1 < o.toUpperCase().indexOf("RELATION") || -1 < o.toUpperCase().indexOf("REL") ? t = "[out:json][timeout:60];rel(" + o.toUpperCase().replace("RELATION", "").replace("REL", "") + ");(._;>;);out;" : a(new Error("osm id invalid. must begin with 'node', 'way' or 'relation'.")), n(t, {
                            flatProperties: !0
                        }).then(function(e) {
                            var t = e && e.features && 0 < e.features.length && e.features[0] || null;
                            t ? (r(t), i.add(t, o)) : a(new Error("no Feature found."))
                        }).catch(a)
                    })
                })
            },
            query: n,
            parseOsmId: e,
            replaceBboxInQuery: a,
            clearCache: function(e) {
                i.clear(e)
            }
        }
    }(),
    mapcompLabelData = function() {
        function l(a, o) {
            return new Promise(function(t, r) {
                var e;
                overpass.query(14 <= (e = o) ? '[out:json][timeout:120];(node["place"]({{bbox}}););out body;>;out skel qt;' : 12 <= e ? '[out:json][timeout:120];(node["place"="city"]({{bbox}});node["place"="town"]({{bbox}});node["place"="vilage"]({{bbox}});node["place"="borough"]({{bbox}});node["place"="suburb"]({{bbox}});node["place"="quarter"]({{bbox}});node["place"="municipality"]({{bbox}}););out body;>;out skel qt;' : 11 <= e ? '[out:json][timeout:120];(node["place"="city"]({{bbox}});node["place"="town"]({{bbox}});node["place"="vilage"]({{bbox}}););out body;>;out skel qt;' : 9 <= e ? '[out:json][timeout:120];(node["place"="city"]({{bbox}});node["place"="town"]({{bbox}}););out body;>;out skel qt;' : 7 <= e ? '[out:json][timeout:120];(node["place"="city"]({{bbox}});node["place"="state"]({{bbox}});node["place"="country"]({{bbox}}););out body;>;out skel qt;' : 5 <= e ? '[out:json][timeout:120];(node["place"="city"]["capital"="yes"]({{bbox}});node["place"="city"]["capital"](if: is_number(t["population"]) && number(t["population"])>500000)({{bbox}});node["place"="country"]({{bbox}}););out body;>;out skel qt;' : 4 <= e ? '[out:json][timeout:120];(node["place"="city"]["capital"="yes"]({{bbox}});node["place"="city"]["capital"](if: is_number(t["population"]) && number(t["population"])>1000000)({{bbox}});node["place"="country"]({{bbox}}););out body;>;out skel qt;' : 2 <= e ? '[out:json][timeout:120];(node["place"="city"]["capital"="yes"]({{bbox}});node["place"="country"]({{bbox}}););out body;>;out skel qt;' : '[out:json][timeout:120];(node["place"="continent"]({{bbox}});node["place"="country"]({{bbox}}););out body;>;out skel qt;', {
                    bbox: a
                }).then(function(e) {
                    t(e)
                }).catch(function(e) {
                    r(e)
                })
            })
        }
        var c = dataCache("placesTile", "geojson", {
                cachingTime: 2628e6,
                cachePath: ["preferences", "overpassPlaceTilesCachePath"]
            }),
            u = {};
        return {
            getFeatures: function(e, t, r) {
                t = t || [1920, 1080];
                var a = Math.min(Math.max(.5, r - 1), 2),
                    p = Math.min(14, Math.max(0, Math.floor(e.view.zoom + tilecalculation.zoomDiffByResolution(Math.max(t[0], t[1]), gl.globalInterpolationTileSize * a)))),
                    s = tilecalculation.getTileRequirementByViewPointsAndZoom(e.viewPoints, p, gl.globalInterpolationTileSize);
                return new Promise(function(n, i) {
                    Promise.all(s.map(function(a) {
                        return new Promise(function(t, e) {
                            var r;
                            r = a.quad, c.get(r).then(t).catch(function(e) {
                                glLogger.error("getTileFeatureCollectionFromCache", e), t(e)
                            })
                        })
                    })).then(function(e) {
                        var t, r = e.filter(geojsonHelpers.isFeaturecollection),
                            a = tilecalculation.getTileAryDiffQuad(s, r);
                        t = a.length ? tilecalculation.getBboxsFromTilesByOffset(a) : [];
                        var o = tilecalculation.getBboxsFromTilesByOffset(s);
                        Promise.all(t.map(function(e) {
                            return l(e, p)
                        }).concat(r.map(function(e) {
                            return Promise.resolve(e)
                        }))).then(function(e) {
                            var s = [],
                                l = e.reduce(function(e, t) {
                                    return e.concat(t.features.filter(geojsonHelpers.isFeaturePoint) || [])
                                }, []);
                            o.forEach(function(i, e) {
                                tilecalculation.getTilesFromBbox(i, p).forEach(function(t) {
                                    var o, n, e, r, a;
                                    s.filter(function(e) {
                                        return e.quad === t.quad
                                    }).length || (o = tilecalculation.getBbox(t), geojsonHelpers.isBboxInsideBbox(o, i) && (n = !1, (e = turf.featureCollection(l.filter(function(e) {
                                        var t, r, a = geojsonHelpers.isFeatureInBbox(e, o);
                                        return a && ((t = e) && t.properties && ((r = t.properties.country_code_iso3166_1_alpha_2 || t.properties["ISO3166-1:alpha2"] || t.properties["ISO3166-1"] || null) && (t.properties.iso_a2 = r), "yes" == t.properties.capital && (t.properties.osm_capital = t.properties.capital, t.properties.capital = 2), t.properties.place && (t.properties.class = t.properties.place.toLowerCase()), "city" == t.properties.class && ("yes" == t.properties.capital ? t.properties.rank = 1 : isNaN(Number(t.properties.capital)) ? 1e6 < t.properties.population ? t.properties.rank = 2 : 5e5 < t.properties.population ? t.properties.rank = 3 : 1e5 < t.properties.population && (t.properties.rank = 4) : t.properties.rank = t.properties.capital = Number(t.properties.capital))), e.cacheTime && (n = !0)), a
                                    }))).features.push(turf.bboxPolygon(o)), e.quad = t.quad, e.properties = {
                                        quad: t.quad,
                                        zoom: p,
                                        name: "osm places " + t.quad
                                    }, n || (r = e, a = (new Date).getTime(), r.cacheTime = a, r.features.forEach(function(e) {
                                        e.cacheTime = a
                                    }), c.add(r, r.quad), u["q" + r.quad] = r), s.push(e)))
                                })
                            }), s = s.concat(o.map(turf.bboxPolygon)), n(JSON.parse(JSON.stringify(l)))
                        }).catch(i)
                    })
                })
            },
            clearCache: function(e) {
                c.clear(e)
            }
        }
    }(),
    mapcompLabelApi = function() {
        var r, a, o, n, i = "openmaptiles",
            s = s = [{
                id: "none",
                displayName: "No Data",
                classes: [],
                getLabelFeaturesFromView: function() {
                    return Promise.resolve([])
                },
                attribution: ""
            }, {
                id: "overpass",
                displayName: "OpenStreetMap",
                requiredStyleSourceVars: [],
                classes: n = ["continent", "country", "state", "city", "town", "village", "hamlet", "suburb", "neighbourhood", "isolated_dwelling"],
                getLabelFeaturesFromView: function(r, a, o, i) {
                    return new Promise(function(t, e) {
                        mapcompLabelData.getFeatures(r, a, o).then(function(e) {
                            e.forEach(function(e) {
                                var t, r, a, o = {};
                                for (var n in e.properties) e.properties.hasOwnProperty(n) && -1 == n.toUpperCase().indexOf("NAME:") && (o[n] = e.properties[n]);
                                e.properties = {
                                    localizedName: (a = i, (r = e).properties && (r.properties["name:" + (a && a.ISO639)] || r.properties.name_int || r.properties["name:latin"] || r.properties.name) || ""),
                                    layerName: e.properties.name_int || e.properties.name_en || "Feature",
                                    mapcompLabelClassRank: m(e),
                                    mapcompLabelSortRank: (t = e) && t.properties ? 100 * m(t) + (t.properties.iso_a2 ? 0 : 10) + (t.properties.population && 1 / t.properties.population || 1) : 1 / 0,
                                    class: e.properties.class
                                }, extendObj(e.properties, o)
                            }), t(e)
                        }).catch(e)
                    })
                },
                attribution: "Â© OpenStreetMap contributors"
            }, {
                id: "openmaptiles",
                displayName: "MapTiler",
                requiredStyleSourceVars: ["omtVectorV3TileJson"],
                classes: o = ["continent", "country", "state", "city", "town", "village", "hamlet", "suburb", "neighbourhood", "isolated_dwelling"],
                getLabelFeaturesFromView: function(r, a, o, i) {
                    return new Promise(function(t, e) {
                        mapboxGlTileRenderer.getFeaturesFromView("openmaptilesplaces", [{
                            sourceID: "openmaptiles",
                            parameters: {
                                sourceLayer: "place"
                            }
                        }], r, a, o).then(function(e) {
                            e.forEach(function(e) {
                                var t, r, a, o = {};
                                for (var n in e.properties) e.properties.hasOwnProperty(n) && -1 == n.toUpperCase().indexOf("NAME:") && (o[n] = e.properties[n]);
                                e.properties = {
                                    localizedName: (a = i, (r = e).properties && (r.properties["name:" + (a && a.ISO639)] || r.properties.name_int || r.properties["name:latin"] || r.properties.name) || ""),
                                    layerName: e.properties.name_int || e.properties.name_en || "Feature",
                                    mapcompLabelClassRank: u(e),
                                    mapcompLabelSortRank: (t = e) && t.properties ? 100 * u(t) + (void 0 !== t.properties.rank ? t.properties.rank : 99) : 1 / 0,
                                    class: e.properties.class
                                }, extendObj(e.properties, o)
                            }), t(e)
                        }).catch(e)
                    })
                },
                attribution: "Â© MapTiler Â© OpenStreetMap contributors"
            }, {
                id: "openmaptilesLite",
                displayName: "MapTiler Lite",
                requiredStyleSourceVars: ["omtVectorV3LiteTileJson"],
                classes: a = ["continent", "country", "state", "city", "town", "village", "hamlet", "suburb", "neighbourhood", "isolated_dwelling"],
                getLabelFeaturesFromView: function(r, a, o, i) {
                    return new Promise(function(t, e) {
                        mapboxGlTileRenderer.getFeaturesFromView("openmaptilesplacesLite", [{
                            sourceID: "openmaptiles",
                            parameters: {
                                sourceLayer: "place"
                            }
                        }], r, a, o).then(function(e) {
                            e.forEach(function(e) {
                                var t, r, a, o = {};
                                for (var n in e.properties) e.properties.hasOwnProperty(n) && -1 == n.toUpperCase().indexOf("NAME:") && (o[n] = e.properties[n]);
                                e.properties = {
                                    localizedName: (a = i, (r = e).properties && (r.properties["name:" + (a && a.ISO639)] || r.properties.name_int || r.properties["name:latin"] || r.properties.name) || ""),
                                    layerName: e.properties.name_int || e.properties.name_en || "Feature",
                                    mapcompLabelClassRank: c(e),
                                    mapcompLabelSortRank: (t = e) && t.properties ? 100 * c(t) + (void 0 !== t.properties.rank ? t.properties.rank : 99) : 1 / 0,
                                    class: e.properties.class
                                }, extendObj(e.properties, o)
                            }), t(e)
                        }).catch(e)
                    })
                },
                attribution: "Â© MapTiler"
            }, {
                id: "naturalearthtiles",
                displayName: "Natural Earth",
                requiredStyleSourceVars: ["neVectorV1TileJson"],
                classes: r = ["", "country", "state", "place"],
                getLabelFeaturesFromView: function(r, a, o, e) {
                    return new Promise(function(t, e) {
                        mapboxGlTileRenderer.getFeaturesFromView("naturalearthtilesplaces", [{
                            sourceID: "naturalearth",
                            parameters: {
                                sourceLayer: "country_label"
                            }
                        }, {
                            sourceID: "naturalearth",
                            parameters: {
                                sourceLayer: "state_label"
                            }
                        }, {
                            sourceID: "naturalearth",
                            parameters: {
                                sourceLayer: "place_label"
                            }
                        }], r, a, o, 1.5).then(function(e) {
                            e.forEach(function(e) {
                                var t, r, a = {
                                    localizedName: (r = e).properties && r.properties.name || "",
                                    layerName: e.properties.name_int || e.properties.name_en || "Feature",
                                    mapcompLabelClassRank: p(e),
                                    mapcompLabelSortRank: (t = e) && t.properties ? 100 * p(t) + t.properties.labelrank : 1 / 0,
                                    class: e.properties.sourceLayer && e.properties.sourceLayer.replace("_label", "")
                                };
                                extendObj(e.properties, a)
                            }), t(e)
                        }).catch(e)
                    })
                },
                attribution: "Natural Earth"
            }, {
                id: "naturalearth2tiles",
                displayName: "Natural Earth 2",
                requiredStyleSourceVars: ["neVectorV2TileJson"],
                classes: ["", "country", "state", "city"],
                getLabelFeaturesFromView: function(r, a, o, n) {
                    return new Promise(function(t, e) {
                        mapboxGlTileRenderer.getFeaturesFromView("naturalearth2tilesplaces", [{
                            sourceID: "naturalearth",
                            parameters: {
                                sourceLayer: "places"
                            }
                        }], r, a, o, 1.5).then(function(e) {
                            e.forEach(function(e) {
                                var t, r, a, o = {
                                    localizedName: (a = n, (r = e).properties && (r.properties["name_" + (a && a.ISO639)] || r.properties.name) || ""),
                                    layerName: e.properties.name_en || e.properties.name || "Feature",
                                    mapcompLabelClassRank: l(e),
                                    mapcompLabelSortRank: (t = e) && t.properties ? 1e4 * l(t) + 100 * (void 0 !== t.properties.labelrank ? t.properties.labelrank : 99) + (void 0 !== t.properties.scalerank ? t.properties.scalerank : 99) : 1 / 0,
                                    class: e.properties.featurecla,
                                    capital: "Admin-0 capital" === e.properties.featurecla ? 2 : void 0
                                };
                                extendObj(e.properties, o)
                            }), t(e)
                        }).catch(e)
                    })
                },
                attribution: "Natural Earth"
            }];

        function l(e) {
            if (!e || !e.properties || !e.properties.featurecla) return 99;
            var t = e.properties.featurecla;
            return -1 < ["Admin-0 country"].indexOf(t) ? 2 : -1 < ["Admin-1 scale rank", "Admin-1 minor island", "Admin-1 aggregation"].indexOf(t) ? 3 : -1 < ["Admin-1 capital", "Admin-1 region capital", "Admin-0 region capital", "Admin-0 capital", "Admin-0 capital alt", "Populated place"].indexOf(t) ? 4 : -1 < ["Historic place", "Scientific station", "Meteorological Station"].indexOf(t) ? 7 : 99
        }

        function p(e) {
            if (!e || !e.properties) return 99;
            var t = r.map(function(e) {
                return e + "_label"
            }).indexOf(e.properties.sourceLayer);
            return -1 < t ? t + 1 : 99
        }

        function c(e) {
            if (!e || !e.properties) return 99;
            var t = a.indexOf(e.properties.class);
            return -1 < t ? t + 1 : 99
        }

        function u(e) {
            if (!e || !e.properties) return 99;
            var t = o.indexOf(e.properties.class);
            return -1 < t ? t + 1 : 99
        }

        function m(e) {
            if (!e || !e.properties) return 99;
            var t = n.indexOf(e.properties.class);
            return -1 < t ? t + 1 : 99
        }

        function t(e) {
            var t;
            t = e instanceof Object ? e.data.mapcompLabelInterface.dataApi || i : e || i;
            var r = getItemById(s, t);
            return r && mapStyler.isRequiredStyleSourceVarsAvailable(r.requiredStyleSourceVars) ? r : getItemById(s, "none")
        }
        return {
            get: t,
            all: s,
            available: function(e) {
                return "none" != t(e).id
            }
        }
    }(),
    mapcompLabelHelper = function() {
        function b(e, o, t) {
            if (e.sort(function(e, t) {
                    var r = getItemById(o, e),
                        a = getItemById(o, t);
                    return r.properties.mapcompLabelSortRank - a.properties.mapcompLabelSortRank
                }), t && e.length > t) {
                for (var r, a, n, i = 0; i < e.length; i++) {
                    if (a = getItemById(o, e[i]).properties.class, t < i && r && r != a) {
                        n = i;
                        break
                    }
                    r = a
                }
                n && (e = e.splice(0, n))
            }
            return e
        }
        return {
            sortFeatureIdAry: b,
            getLabelFeaturesFromViews: function(c, u, m, f) {
                var d = [],
                    g = [u.comp.width, u.comp.height],
                    h = u.data.labelDensity,
                    y = u.data.language,
                    S = u.data.mapcompLabelInterface.excludeFilterStr || "";
                return new Promise(function(n, p) {
                    (u.data.mapcompLabelInterface.blockTemplateLabelTexts ? new Promise(function(t, e) {
                        hostInterfaceAE.getLabelFeatures(u).then(function(e) {
                            t(e.reduce(function(e, t) {
                                return e.concat(t.properties.GEOlayersTextLayerTexts || [])
                            }, []))
                        }).catch(function(e) {
                            t([])
                        })
                    }) : Promise.resolve([])).then(function(e) {
                        var t, r, a = [],
                            o = (t = (u.data.mapcompLabelInterface.namesBlacklist || []).concat(e || []), r = [], t && t.length && t.forEach(function(e) {
                                r.push("(String({localizedName}).toUpperCase()=='" + e.trim().toUpperCase() + "')")
                            }), r.join("||"));
                        o && o.length && a.push(o), S && S.length && a.push(S);
                        var i = a.join("||"),
                            s = 0,
                            l = 0;
                        isFunction(m) && m(void 0, "load label data (" + l + "/" + c.length + ")"), Promise.all(c.map(function(n) {
                            return new Promise(function(t, r) {
                                mapcompLabelApi.get(u).getLabelFeaturesFromView(n, g, h, y).then(function(e) {
                                    l++, isFunction(f) && !f() && r(new Error("Finalization canceled")), isFunction(m) && m(void 0, "load label data (" + l + "/" + c.length + ")" + (s ? " - " + s + " Errored" : ""));
                                    var o = [];
                                    e.forEach(function(e) {
                                        void 0 === e.id ? e.id = e.properties.localizedName + ":" + geojsonHelpers.getLabelCoordinates(e).map(function(e) {
                                            return String(e)
                                        }).join(",") : "string" != typeof e.id && (e.id = JSON.stringify(e.id));
                                        var t = e.properties.localizedName;
                                        if (e.properties.localizedName = substituteName(e.properties.localizedName, preferences.mapcompLabelNameSubstitutions.concat(gl.additionalMapcompLabelNameSubstitutions)) || substituteName(e.properties.layerName, preferences.mapcompLabelNameSubstitutions.concat(gl.additionalMapcompLabelNameSubstitutions)) || e.properties.localizedName, e.properties.localizedName !== t && (e.properties.origLocalizedName = t), (!i.length || !featureHelpers.isFeatureFilterMatching(e, i)) && tilecalculation.isLonLatInView(e.geometry.coordinates, n.viewPoints)) {
                                            for (var r = !0, a = 0; a < d.length; a++)
                                                if (d[a].id == e.id) {
                                                    r = !1;
                                                    break
                                                } r && d.push(e), o.indexOf(e.id) < 0 && o.push(e.id)
                                        }
                                    }), t({
                                        featureIds: o,
                                        time: n.time
                                    })
                                }).catch(function(e) {
                                    s++, l++, isFunction(m) && m(void 0, "load label data (" + l + "/" + c.length + ")" + (s ? " - " + s + " Errored" : "")), t({
                                        featureIds: [],
                                        time: n.time,
                                        error: e && e.message || "unknown error"
                                    })
                                })
                            })
                        })).then(function(a) {
                            a.filter(function(e, t) {
                                var r = e.featureIds;
                                return JSON.stringify(r) != JSON.stringify(a[t + 1] && a[t + 1].featureIds)
                            }), a = a.map(function(e) {
                                var t, r;
                                e.featureIds = b(e.featureIds, d, 10 * h - 9), e.featureIds = e.featureIds.splice(0, 100);
                                for (var a = 0; a < Math.min(2, e.featureIds.length); a++) {
                                    if (t = getItemById(d, e.featureIds[a]), r && (t && t.properties.class) != r && ("continent" == r || "country" == r)) {
                                        e.featureIds.splice(0, a);
                                        break
                                    }
                                    r = t && t.properties.class
                                }
                                return e
                            }), s < c.length ? n({
                                features: d,
                                featureIdsByTimeAry: a,
                                errorCount: s
                            }) : p(new Error("all data requests errored"))
                        }).catch(p)
                    })
                })
            },
            mapcompLabelNameSubstitutionFactory: function(e, t) {
                return {
                    inV: e || "",
                    outV: t || ""
                }
            }
        }
    }(),
    aespwrapper = function() {
        var i, s, l, e = {
                productVersion: gl.manifestVersion,
                preferencesCallback: function() {
                    baseControllerScope().windowLayoutState.suppressFlyoutMenueLayoutStateChanges || baseControllerScope().editPreferences()
                },
                helpCallback: function() {
                    csInterface.requestOpenExtension("com.markusbergelt.geolayers3.help", "")
                },
                customFlyoutMenuEntries: {
                    callback: function(e) {
                        "projects" == e.data.menuId && (baseControllerScope().windowLayoutState.suppressFlyoutMenueLayoutStateChanges || baseControllerScope().setWindowLayoutState("projects"))
                    },
                    xml: '<MenuItem Id="projects" Label="Projects"/> '
                },
                googleAnalyticsMeasurementId: "G-R8RZM5T0D4",
                googleAnalyticsApiSecret: "Mx1YP9_aS9CvIZuAuDGYUw",
                betaMode: !1,
                betaExpirationDate: new Date("October 15, 2019")
            },
            t = {
                init: function() {
                    return new Promise(function(o, n) {
                        t.aesp = new Aesp(e, function(e, t, r, a) {
                            (l = a).isValid = e, l.isTrial = t, i ? s || s == e || (i = !1, preInit()) : (i = !0, e ? o({
                                isTrial: t
                            }) : n(new Error("No valid License"))), s = e
                        })
                    })
                },
                aesp: {},
                getAuthToken: function() {
                    preferences.maptilerApiKey = "q9BvQ3ffWnAB1QK1QSdk";
                    if (!l) throw new Error("No AESP Details available");
                    var e = [l["product ID"], l["first name"], l["last name"], l["license end"], l["license start"], l["license type"], l["number of user licenses"], l.serial, l.isValid, l.isTrial, preferences.backendWildcard, preferences.maptilerApiKey],
                        t = JSON.stringify(e),
                        r = (new TextEncoder).encode(t);
                    return btoa(String.fromCharCode.apply(null, r))
                }
            };
        return t
    }(),
    openOnlineProjectAndShowMapcompWrappers = function(n, i, s, l, p, c) {
        return l = l || function(e, t) {}, fs.mkdirsSync(preferences.sampleProjectsPath), new Promise(function(t, r) {
            function a(e) {
                switch (s) {
                    case "labelTemplates":
                        hostInterfaceAE.addLabelTemplateProject(e).then(function() {
                            baseControllerScope().setWindowLayoutState("default"), t(e)
                        }).catch(r);
                        break;
                    default:
                        openProjectAndShowMapcompWrappers(e, !0, c).then(function() {
                            t(e)
                        }).catch(r)
                }
            }

            function o(e) {
                1 < e.length ? modalsControllerScope().actionoptions("Choose a project", "There are multiple versions of this project available. Please choose one.", e.map(function(e) {
                    return {
                        name: path.basename(e, ".aet"),
                        do: function() {
                            a(e)
                        },
                        class: "btn-outline-primary"
                    }
                }), function() {
                    r(new Error(gl.userCanceledTaskErrorMessage))
                }) : setTimeout(function() {
                    a(e[0])
                }, 1e3)
            }
            var e = getFilesInDirectory(preferences.sampleProjectsPath + i, /\.aep|aet$/);
            e && e.length && !p ? o(e) : downloadFile(n, preferences.sampleProjectsPath + i + ".zip", l).then(function(t) {
                fs.createReadStream(t).pipe(unzipper.Extract({
                    path: preferences.sampleProjectsPath + i + path.sep
                })).on("finish", function() {
                    var e = getFilesInDirectory(preferences.sampleProjectsPath + i, /\.aep|aet$/);
                    e ? o(e) : r(new Error("no .aep or .aet found"))
                }).on("error", function(e) {
                    setTimeout(function() {
                        rimraf(t, function(e) {
                            e && glLogger.error("openOnlineProjectAndShowMapcompWrappers", e)
                        })
                    }, 2e3), r(e)
                })
            }).catch(r)
        })
    },
    openProjectAndShowMapcompWrappers = function(r, a, o) {
        return new Promise(function(e, t) {
            hostInterfaceAE.openProject(r, a).then(function() {
                o && baseControllerScope().toggleMapcompSortType(o), baseControllerScope().setWindowLayoutState("selectmapcomp"), e()
            }).catch(t)
        })
    },
    requestCollect = {},
    mapboxGlTransformRequest = function(e, t) {
        return requestCollect[e] || (gl.counters.sourceReq = (gl.counters.sourceReq || 0) + 1, requestCollect[e] = !0), {
            url: e,
            headers: getCustomRequestHeadersByUrl(e)
        }
    },
    replaceStyleSourceVars = function(e) {
        var t = JSON.parse(JSON.stringify(licensingOptions.styleSourceVars || {}));
        if (preferences.styleSourceVars)
            for (var r in preferences.styleSourceVars) preferences.styleSourceVars.hasOwnProperty(r) && preferences.styleSourceVars[r] && preferences.styleSourceVars[r].length && (t[r] = preferences.styleSourceVars[r]);
        for (var r in t) t.hasOwnProperty(r) && (e = replaceAll(e, "{" + r + "}", t[r]));
        return e
    },
    replaceLanguageVars = function(e, t) {
        return replaceAll(replaceAll(e, "{ISO639}", (t = t || preferences.defaultLanguage).ISO639), "{IETFBCP47}", t.IETFBCP47)
    },
    compatibilityV2 = {
        serverProfile2StyleInterface: function(e) {
            if ("GEOlayers2serverprofiles" == e.type || e.standartListItem && "universalApi" == e.standartListItem.providerApi && 1 == e.standartListItem.enableTileDownload) return e.listItems && e.listItems instanceof Array && (e = e.listItems[0]), "wmsApi" == e.providerApi && (e.tileUriMask = e.tileUriMask.replace("bbox={bboxEPSG3857xMin},{bboxEPSG3857yMin},{bboxEPSG3857xMax},{bboxEPSG3857yMax}", "bbox={bbox-epsg-3857}")), {
                GL3jsonType: "styleInterface",
                baseColors: [],
                lineWidthMult: 1,
                indexedColors: [],
                indexedLineWidths: [],
                indexedRasterInterfaces: [{
                    indexId: "indexedRaster1",
                    id: "rastersource1",
                    show: !0,
                    name: "Raster Source",
                    tileUri: e.tileUriMask,
                    minzoom: 0,
                    maxzoom: e.maxZL,
                    tileSize: e.tileSizeIn || e.tileSize,
                    scheme: -1 < e.tileUriMask.toLowerCase().indexOf("{yi}") ? "tms" : "xyz"
                }],
                indexedStyleJsonStr: '{"version":8,"name":"GEOlayers 3 Interface Style","sources":{"rastersource1":{"type":"raster","tiles":["{indexedRaster1_tileUri}"],"minzoom":"{indexedRaster1_minzoom}","maxzoom":"{indexedRaster1_maxzoom}","tilesize":256,"tileSize":"{indexedRaster1_tileSize}","scheme":"{indexedRaster1_scheme}"}},"layers":[{"id":"raster1","type":"raster","source":"rastersource1","minzoom":0,"maxzoom":21,"raster-fade-duration":0,"raster-resampling":"nearest","paint":{"raster-hue-rotate":"{varHue}","raster-brightness-min":"{varBrightMin}","raster-opacity":"{varOpacity}","raster-brightness-max":"{varBrightMax}","raster-saturation":"{varSaturation}","raster-contrast":"{varContrast}"}}],"id":"skhs994af"}',
                name: e.name || "GEOlayers 2 Raster",
                id: "ras2",
                type: "raster",
                fileFormat: "png" == e.fileExtension.toLowerCase() ? "png" : "jpg",
                providerAttribution: e.copyrightStr,
                editProviderAttribution: !0,
                indexedVars: [{
                    name: "Hue",
                    type: "number",
                    min: 0,
                    max: 359,
                    step: 1,
                    options: [],
                    value: "0",
                    indexedId: "varHue"
                }, {
                    name: "Opacity",
                    type: "number",
                    min: 0,
                    max: 1,
                    step: .01,
                    options: [],
                    value: 1,
                    indexedId: "varOpacity"
                }, {
                    name: "Black",
                    type: "number",
                    min: 0,
                    max: 1,
                    step: .01,
                    options: [],
                    value: 0,
                    indexedId: "varBrightMin"
                }, {
                    name: "White",
                    type: "number",
                    min: 0,
                    max: 1,
                    step: .01,
                    options: [],
                    value: 1,
                    indexedId: "varBrightMax"
                }, {
                    name: "Contrast",
                    type: "number",
                    min: -1,
                    max: 1,
                    step: .01,
                    options: [],
                    value: 0,
                    indexedId: "varContrast"
                }, {
                    name: "Saturation",
                    type: "number",
                    min: -1,
                    max: 1,
                    step: .01,
                    options: [],
                    value: 0,
                    indexedId: "varSaturation"
                }]
            }
        },
        drawingOptionsExport2DrawingOptions: function(e) {
            if (e.drawingOptions && e.drawingOptions instanceof Array && e.drawingOptions.length && e.drawingOptions[0].fill && e.drawingOptions[0].stroke) return e.drawingOptions.forEach(function(e) {
                e.fill.fillColor = mapStyler.normalizeColor(e.fill.fillColor), e.fill.strokeColor = mapStyler.normalizeColor(e.fill.strokeColor), e.fill.strokeGapColor = mapStyler.normalizeColor(e.fill.strokeGapColor)
            }), e.drawingOptions
        }
    },
    mainNgApp = angular.module("mainNgApp", ["ui.bootstrap-slider", "vs-repeat", "ui.bootstrap", "dndLists", "pr.longpress", "pr.rightclick"]),
    mainUiMapHelpers = function() {
        function e(e) {
            if (!mainUiMapIsLoaded) return null;
            var t, r, a, o;
            !e || (t = normalizeGeoJSONBBox(geojsonHelpers.getBbox(e))) && (r = new mapboxgl.LngLatBounds([t[0], t[1]], [t[2], t[3]]), mainUiMap.resize(), (e instanceof Array ? 1 == e.length && geojsonHelpers.isFeatureView(e[0]) : geojsonHelpers.isFeatureView(e)) ? (a = e instanceof Array ? e[0].properties.GEOlayersView : e.properties.GEOlayersView, o = e instanceof Array ? e[0].properties.GEOlayersMapcompSize : e.properties.GEOlayersMapcompSize, g(mainUiMap, a, o || [1920, 1080])) : mainUiMap.fitBounds(r, {
                padding: 30,
                easing: function(e) {
                    return 1
                }
            }))
        }

        function r(e) {
            var t;
            (t = "string" == typeof e ? getMapboxStyle(e) : e) && mainUiMap.setStyle(t)
        }

        function a(e) {
            switch (e && 0 < m && (m = 0), m) {
                case 1:
                    var t = baseControllerScope();
                    if (t.isMapcompWrapperSelected()) {
                        var r = mapStyler.getMapboxStyleFromStyleInterface(t.selectedMapcompWrapper.styleInterface);
                        if ("empty" != r.id) return r
                    }
                    return m = 0, getMapboxStyle("darkMatter");
                default:
                    return getMapboxStyle("darkMatter")
            }
        }

        function t(e) {
            var t = a(e);
            "darkmatter" === t.id && (t = f(t)), mainUiMap.setStyle(t)
        }

        function o(e, t) {
            var r = e.unproject({
                x: t.point.x - 5,
                y: t.point.y - 5
            });
            r.lng = normalizeLon(r.lng);
            var a = e.unproject({
                x: t.point.x + 5,
                y: t.point.y + 5
            });
            a.lng = normalizeLon(a.lng);
            var o = [Math.min(r.lng, a.lng), Math.min(r.lat, a.lat), Math.max(r.lng, a.lng), Math.max(r.lat, a.lat)];
            return o[0] < 0 && 0 < o[2] ? o[2] = -180 : 0 < o[0] && o[2] < 0 && (o[2] = 180), o
        }

        function n(e, t) {
            var r = e.unproject(t.point);
            return r.lng = normalizeLon(r.lng), r
        }

        function i() {
            var t = new mapboxgl.Map({
                container: "mainUiMap",
                style: mainUiMapHelpers.getDefaultStyle(),
                center: [0, 0],
                zoom: 1,
                bearing: 0,
                pitch: 0,
                bearingSnap: 0,
                attributionControl: !1,
                doubleClickZoom: !1,
                touchZoomRotate: !1,
                localIdeographFontFamily: "'Verdana', sans-serif",
                maxTileCacheSize: 16,
                boxZoom: !1,
                transformRequest: mapboxGlTransformRequest,
                keyboard: !1,
                fadeDuration: 0
            });
            return t.on("click", function(e) {
                baseControllerScope().mainUiMapClicked(n(t, e), o(t, e), e)
            }), t.on("dblclick", function(e) {
                baseControllerScope().mainUiMapDblClicked(n(t, e), o(t, e), e)
            }), t.on("contextmenu", function(e) {
                baseControllerScope().mainUiMapRightClicked(n(t, e), o(t, e), e)
            }), t
        }
        var s, l, p, c, u = function(e, t) {
                var r, a = "GEOlayersFeaturePreview",
                    o = [a + "Polygons", a + "Lines", a + "Points", a + "Bbox"];
                if (!mainUiMapIsLoaded) return null;
                !t || (r = geojsonHelpers.getBboxFeature(e)) && e.push(r);
                var n = turf.flatten(turf.featureCollection(geojsonHelpers.normalizeAndGetFeatures(e))),
                    i = mainUiMap.getSource(a);
                i ? i.setData(n) : i = mainUiMap.addSource(a, {
                    type: "geojson",
                    data: n
                });
                var s = mainUiMap.getLayer("onlineSearchResults");
                mainUiMap.getLayer(o[0]) || mainUiMap.addLayer({
                    id: o[0],
                    source: a,
                    filter: ["all", ["match", ["geometry-type"], "Polygon", !0, !1],
                        ["!", ["has", "GEOlayersBboxFeature"]]
                    ],
                    type: "fill",
                    layout: {},
                    paint: {
                        "fill-color": "#2d8ceb",
                        "fill-opacity": .5
                    }
                }, s && s.id), mainUiMap.getLayer(o[1]) || mainUiMap.addLayer({
                    id: o[1],
                    source: a,
                    filter: ["all", ["match", ["geometry-type"],
                            ["Polygon", "LineString"], !0, !1
                        ],
                        ["!", ["has", "GEOlayersBboxFeature"]]
                    ],
                    type: "line",
                    layout: {
                        "line-join": "round",
                        "line-cap": "round"
                    },
                    paint: {
                        "line-color": "#2d8ceb",
                        "line-width": ["match", ["geometry-type"], "Polygon", .75, 3]
                    }
                }, s && s.id), mainUiMap.getLayer(o[2]) || mainUiMap.addLayer({
                    id: o[2],
                    source: a,
                    filter: ["match", ["geometry-type"], "Point", !0, !1],
                    type: "circle",
                    paint: {
                        "circle-radius": 4,
                        "circle-color": "#2d8ceb"
                    }
                }, s && s.id), mainUiMap.getLayer(o[3]) || mainUiMap.addLayer({
                    id: o[3],
                    source: a,
                    filter: ["all", ["match", ["geometry-type"],
                            ["Polygon", "LineString"], !0, !1
                        ],
                        ["has", "GEOlayersBboxFeature"]
                    ],
                    type: "line",
                    layout: {
                        "line-join": "round"
                    },
                    paint: {
                        "line-color": "#2d8ceb",
                        "line-width": 1,
                        "line-dasharray": [2, 2]
                    }
                }, s && s.id)
            },
            m = 0,
            f = function(e, t) {
                return t = t || preferences.defaultLanguage, mapStyler.setStyleLanguage(e, t, !0)
            },
            d = function() {
                glLogger.error("Main UI Map WebGL Context Lost... building new in 5s"), s && clearTimeout(s), s = setTimeout(function() {
                    mainUiMap = i(), mapcompNavControllerScope().addNavEventListeners(), mainUiMap.on("webglcontextlost", d)
                }, 5e3)
            },
            g = function(e, t, r) {
                e.setCenter([t.longitude || 0, t.latitude || 0]), e.setZoom(clip((t.zoom || 0) - Math.max(zoomDiffByResolution(e.getContainer().offsetWidth, r[0]), zoomDiffByResolution(e.getContainer().offsetHeight, r[1])), 0, gl.globalMaxZoom)), e.setBearing(360 - normalizeX(t.bearing || 0, 360).x), e.setPitch(t.pitch || 0)
            },
            h = "nbaoenbaenjbnaelvksmoia",
            y = function(e, t) {
                var r;
                t && (p = JSON.stringify(e), r = mainUiMap.getCenter(), l = projectCoordinate([r.lng, r.lat]));
                var a = turf.bboxClip(e, [-1 / 0, 0, 1 / 0, gl.globalMapSize]);
                geojsonHelpers.reproject(a, unprojectCoordinate);
                var o = mainUiMap.getSource(h);
                o ? o.setData(a) : o = mainUiMap.addSource(h, {
                    type: "geojson",
                    data: a
                }), mainUiMap.getLayer(h) || mainUiMap.addLayer({
                    id: h,
                    type: "line",
                    source: h,
                    paint: {
                        "line-color": "#2d8ceb",
                        "line-opacity": .35,
                        "line-width": 2
                    }
                })
            },
            S = function() {
                b(c)
            },
            b = function(e) {
                var t;
                e && (t = e.getElement(), e.remove(), t.remove())
            };
        return {
            showFeatures: u,
            clearShowFeatures: function() {
                u([])
            },
            updateMapcompView: function(e) {
                if (!mainUiMapIsLoaded) return null;
                var t;
                mapcompHelpers.isMapcompWrapper(e) ? (t = mapcompHelpers.getMapcompViewFeature(e), y(t, !0)) : (mainUiMap.getLayer(h) && mainUiMap.removeLayer(h), mainUiMap.getSource(h) && mainUiMap.removeSource(h))
            },
            addFeatureSymbols: function(e, t) {
                if (!mainUiMapIsLoaded) return null;
                if (!mainUiMap.getStyle().glyphs) return null;
                var r = mainUiMap.getSource(t);
                r ? r.setData(turf.featureCollection(e)) : mainUiMap.addSource(t, {
                    type: "geojson",
                    data: {
                        type: "FeatureCollection",
                        features: e
                    }
                }), mainUiMap.getLayer(t) && mainUiMap.removeLayer(t), mainUiMap.addLayer({
                    id: t,
                    type: "symbol",
                    source: t,
                    layout: {
                        "text-field": "{name}",
                        "text-font": ["Tahoma", "Arial Unicode MS Bold"],
                        "text-offset": [0, 0],
                        "text-anchor": "top",
                        "text-size": 15
                    },
                    paint: {
                        "text-color": "rgb(255,255,255)",
                        "text-halo-color": "rgba(0,0,0,0.7)",
                        "text-halo-width": 2,
                        "text-halo-blur": 1
                    }
                })
            },
            removeLayer: function(e) {
                if (!mainUiMapIsLoaded) return null;
                mainUiMap.removeLayer(e)
            },
            fitToFeatures: e,
            fitToFeature: e,
            isFeatureInMainUIMapBounds: function(e) {
                return geojsonHelpers.isFeatureInMapBounds(e, mainUiMap.getBounds())
            },
            setStyle: r,
            resetStyle: t,
            setLanguage: f,
            setStyleInterface: function(e) {
                var t;
                mapStyler.isStyleInterfaceValidForVersion(e) && (t = mapStyler.getMapboxStyleFromStyleInterface(e), r(t))
            },
            getDefaultStyle: a,
            buildMainUiMap: i,
            rebuildMainUiMap: d,
            setViewToMapcomp: function(e) {
                g(mainUiMap, e.view, [e.comp.width, e.comp.height])
            },
            mapcompViewMove: function() {
                if (!mainUiMapIsLoaded || !l || !p) return null;
                var e, t, r;
                preferences.showSelectedMapcompViewInMainUIMap && (e = mainUiMap.getCenter(), t = projectCoordinate([e.lng, e.lat]), r = JSON.parse(p), geojsonHelpers.reproject(r, function(e) {
                    return [e[0] - (l[0] - t[0]), e[1] - (l[1] - t[1])]
                }), y(r))
            },
            toggleDefaultStyle: function() {
                1 < ++m && (m = 0), t()
            },
            removeReverseGeocodeMarker: S,
            addReverseGeocodeMarker: function(e) {
                S();
                var t = document.createElement("span");
                t.className = iconClasses.reverseGeocodeMarker + " activecolor", c = new mapboxgl.Marker(t).setLngLat(e).addTo(mainUiMap)
            },
            addDraggableMarker: function(t) {
                var e = {
                    icon: "label",
                    lngLat: mainUiMap.getCenter(),
                    callback: function(e) {}
                };
                extendObj(e, t), t = e;
                var r = document.createElement("span");
                r.className = iconClasses[t.icon] + " activecolor";
                var a = new mapboxgl.Marker({
                    element: r,
                    draggable: !0
                });
                return a.setLngLat(t.lngLat), a.addTo(mainUiMap), a.on("dragend", function() {
                    var e = a.getLngLat();
                    t.callback(e)
                }), a
            },
            removeMarker: b
        }
    }(),
    mainUiMap = mainUiMapHelpers.buildMainUiMap();
mainUiMap || alert("webGL could't be initialized... Please contact Support.");
var mainUiMapIsLoaded = !1;
mainUiMap.on("load", function() {
    mainUiMapIsLoaded = !0
}), mainUiMap.on("webglcontextlost", mainUiMapHelpers.rebuildMainUiMap), mainNgApp.controller("baseController", ["$scope", function(S) {
    var e, t, r;
    S.initReady = !1, S.safeApply = function(e) {
        var t = this.$root.$$phase;
        "$apply" == t || "$digest" == t ? e && "function" == typeof e && e() : this.$apply(e)
    }, S.highlightSelectedMapcomp = function() {
        S.safeApply(function() {
            S.highlightSelectedMapcompActive = !0
        }), setTimeout(function() {
            S.safeApply(function() {
                S.highlightSelectedMapcompActive = !1
            })
        }, 1e3)
    }, S.getItemById = getItemById, S.notificationbar = {
        notify: function(e, t) {
            var r = this;
            r.curTimeout && clearTimeout(r.curTimeout), t && (r.curTimeout = setTimeout(function() {
                S.safeApply(function() {
                    r.isOpen = !1
                })
            }, 5e3)), S.safeApply(function() {
                r.message = e, r.isOpen = !0
            })
        },
        close: function() {
            this.curTimeout && clearTimeout(this.curTimeout), this.isOpen = !1
        },
        isOpen: !1,
        message: "",
        curTimeout: !1
    }, S.openInDefaultBrowser = window.cep.util.openURLInDefaultBrowser, S.activeOnlineRoutingApi = activeOnlineRoutingApi, S.activeOnlineSearchApis = activeOnlineSearchApis, S.bingMapStyleNames = bingmapsHelper.getMapStyleNames(), S.gl = gl, S.preferences = preferences, S.renderPathModes = [{
        name: "default",
        displayName: "Default"
    }, {
        name: "relative",
        displayName: "Relative Path"
    }, {
        name: "absolute",
        displayName: "Absolute Path"
    }], S.licensingOptions = licensingOptions, S.aeprojectChanged = function(e, t) {
        var r;
        S.updateMapcompWrappers(), S.updateLabelTemplates(), S.updatePrefsFromProject(), S.updateLabelTemplates(), S.updateDrawingOptionsFromProject(), S.updateLabelAndDrawingOptionsMapcompBlacklistsFromProject(), e && (r = e.projectPath, glLogger.log("ae project changed: ", r), (!t || t && e && path.dirname(e.projectPath) != path.dirname(t.projectPath)) && (S.runAutorunJsxFile(r), browserControllerScope().loadGeoJsonsInDir(r)), hostInterfaceAE.checkProjectForErrors().then(function(e) {
            var t;
            e.length && ((t = e[0]).closingNeeded ? confirm(t.title, t.message, "Cancel", "Close Project").then(function() {
                hostInterfaceAE.closeProject()
            }).catch(glLogger.log) : simpleAlert(t.title, t.message), glLogger.log("Project Errors", e))
        }))
    }, S.savePreferences = function() {
        fs.outputFile(gl.userPath + "preferences.json", angular.toJson(preferences))
    }, S.loadPreferences = function(a) {
        return new Promise(function(r, e) {
            fs.readJson(a || gl.userPath + "preferences.json", function(e, t) {
                e ? (glLogger.error("Prefs couldn't be read, trying legacy prefs file", e), fs.readJson(a || gl.userPath + "preferences_v1_0.json", function(e, t) {
                    e ? (glLogger.error("Legacy Prefs couldn't be read, running with default prefs", e), r(!1)) : S.safeApply(function() {
                        S.preferences = extendObj(preferences, t), r(!0)
                    })
                })) : S.safeApply(function() {
                    S.preferences = extendObj(preferences, t), r(!0)
                })
            })
        })
    }, S.getPrefsToSaveInProject = function() {
        return (whichPrefsToSaveInProject() || []).reduce(function(e, t) {
            return e[t] = preferences[t], e
        }, {})
    }, S.updatePrefsFromProject = function() {
        return new Promise(function(t, e) {
            hostInterfaceAE.loadProjectData(gl.projectDataPreferencesName).then(function(e) {
                extendObj(preferences, e), t(S.getPrefsToSaveInProject())
            }).catch(function(e) {
                t(S.getPrefsToSaveInProject())
            })
        })
    }, S.savePrefsSubsetToProject = function() {
        return new Promise(function(t, e) {
            hostInterfaceAE.saveProjectData(gl.projectDataPreferencesName, S.getPrefsToSaveInProject()).then(function(e) {
                t(S.getPrefsToSaveInProject())
            }).catch(function(e) {
                t(S.getPrefsToSaveInProject())
            })
        })
    }, S.clearMainUiMapMapcompView = function() {
        mainUiMapHelpers.updateMapcompView(!1)
    }, S.updateMainUiMapMapcompView = function(e) {
        e = mapcompHelpers.isMapcompWrapper(e) ? e : S.isMapcompWrapperSelected() ? S.selectedMapcompWrapper : null, preferences.showSelectedMapcompViewInMainUIMap && S.windowLayoutState.mainUiMapControlsMapcomp && e ? mainUiMapHelpers.updateMapcompView(e) : mainUiMapHelpers.updateMapcompView(!1)
    }, S.watchPreferencesActive = !1, S.$watch("preferences", function(r, a) {
        S.watchPreferencesActive && (e && clearTimeout(e), e = setTimeout(S.savePreferences, 1e3), S.updateMainUiMapMapcompView(), r.customDefaultLabelTemplatesPath == a.customDefaultLabelTemplatesPath && r.useCustomDefaultLabels == a.useCustomDefaultLabels || hostInterfaceAE.run("updateGl", {
            customDefaultLabelTemplatesPath: r.customDefaultLabelTemplatesPath,
            useCustomDefaultLabels: r.useCustomDefaultLabels
        }), r.allwaysPurgeUndoCache != a.allwaysPurgeUndoCache && hostInterfaceAE.run("updateGl", {
            allwaysPurgeUndoCache: r.allwaysPurgeUndoCache
        }), (whichPrefsToSaveInProject() || []).reduce(function(e, t) {
            return e || r[t] != a[t]
        }, !1) && (t && clearTimeout(t), t = setTimeout(S.savePrefsSubsetToProject, 2e3)))
    }, !0), S.resetPreferences = function(e) {
        var t = e || preferences;
        S.safeApply(function() {
            extendObj(t, defaultPreferences)
        })
    }, S.importPreferences = function(e, t) {
        var r = t || preferences;
        fileImport.require("preferences", !1, e).then(function(e) {
            S.safeApply(function() {
                extendObj(r, e)
            })
        }).catch(function(e) {
            simpleAlert("Can't import Preferences", e && e.message)
        })
    }, S.exportPreferences = function(e) {
        var t = e || preferences;
        fileExport.do(t, "GEOlayers 3 Preferences").then(function(e) {
            simpleAlert("Done!", "Find your File here: " + e)
        }).catch(glLogger.error)
    }, S.preferencesToEdit = {}, S.showHiddenPrefs = !1, S.toggleHiddenPrefs = function(e) {
        e.altKey && (S.showHiddenPrefs = !S.showHiddenPrefs)
    }, S.editPreferences = function() {
        gl.tempUseDifferentOnlineSearchApi = !1, S.preferencesToEdit = angular.copy(preferences), S.setWindowLayoutState("preferences")
    }, S.applyPreferencesToEdit = function() {
        S.safeApply(function() {
            extendObj(preferences, S.preferencesToEdit), mainUiMapHelpers.resetStyle(!0)
        })
    }, S.createLogFile = function() {
        fileExport.do(glLogger.getLog(), "GEOlayers 3 Log")
    }, S.toggleSimplifyGeometry = function() {
        preferences.drawingGlobalSimplify ? preferences.drawingGlobalSimplifyByZoomRange ? (preferences.drawingGlobalSimplify = !1, preferences.drawingGlobalSimplifyByZoomRange = !1) : preferences.drawingGlobalSimplifyByZoomRange = !0 : preferences.drawingGlobalSimplify = !0
    }, S.toggleHideDefaultStyleInterfacesId = function(e) {
        var t = S.preferencesToEdit.hideDefaultStyleInterfacesIds.indexOf(e.id); - 1 < t ? S.preferencesToEdit.hideDefaultStyleInterfacesIds.splice(t, 1) : S.preferencesToEdit.hideDefaultStyleInterfacesIds.push(e.id)
    }, S.isDefaultStyleInterfacesHidden = function(e, t) {
        return t ? -1 < t.hideDefaultStyleInterfacesIds.indexOf(e.id) : -1 < preferences.hideDefaultStyleInterfacesIds.indexOf(e.id)
    }, S.iconClasses = iconClasses, S.Math = Math, S.languages = languages, S.mapcompHelpers = mapcompHelpers, S.mainUiMapHelpers = mainUiMapHelpers, S.geojsonHelpers = geojsonHelpers, S.mapcompLabelHelper = mapcompLabelHelper, S.defaultDrawingOptions = defaultDrawingOptions, S.shortenString = function(e, t) {
        return e && e.length > t && e.substr ? e.substr(0, t) + "..." : e
    }, S.getFeatureIconClass = function(e) {
        if (geojsonHelpers.isFeaturecollection(e)) {
            if (e.GEOlayersPendingFeature) return iconClasses.pending;
            switch (e.GEOlayersBrowserIcon) {
                case void 0:
                    return iconClasses.featureCollection;
                default:
                    return iconClasses[e.GEOlayersBrowserIcon] || iconClasses.featureCollection
            }
        } else {
            var t;
            if (e.GEOlayersBrowserIcon && (t = iconClasses[e.GEOlayersBrowserIcon]), t) return t;
            if (geojsonHelpers.isFeatureView(e)) return iconClasses.currentView;
            if (geojsonHelpers.isFeaturePoint(e)) return iconClasses.point;
            if (geojsonHelpers.isFeaturePolygon(e)) return iconClasses.polygon;
            if (geojsonHelpers.isFeatureLinestring(e)) return iconClasses.line;
            if (geojsonHelpers.isFeatureGeometrycollection(e)) return iconClasses.geometryCollection
        }
    }, S.onlineSearchApis = onlineSearchApis, S.defaultStyleInterfaces = defaultStyleInterfaces, S.defaultMapcompLabelInterfaces = defaultMapcompLabelInterfaces, S.customStyleInterfacesPath = gl.userPath + "customStyleInterfaces", S.customStyleInterfaces = customStyleInterfaces, S.addToCustomStyleInterfaces = function(e) {
        if (e && "styleInterface" == e.GL3jsonType) {
            for (; getItemById(defaultStyleInterfaces, e.id) || getItemById(customStyleInterfaces, e.id) || S.additionalMapcompStyleInterfaces && getItemById(S.additionalMapcompStyleInterfaces, e.id);) mapStyler.refreshStyleInterfaceId(e);
            S.safeApply(function() {
                customStyleInterfaces.push(e), customStyleInterfaces.sort(function(e, t) {
                    return e.name.localeCompare(t.name)
                })
            })
        }
    }, S.loadCustomStyleInterfaces = function() {
        getDirFiles(S.customStyleInterfacesPath, !0).forEach(function(e) {
            var t = void 0;
            try {
                t = fs.readJsonSync(e)
            } catch (e) {}
            t && (t.sourceFilePath = e, S.addToCustomStyleInterfaces(t))
        }), preferences.additionalCustomStyleInterfacesPath.length && getDirFiles(preferences.additionalCustomStyleInterfacesPath, !0).forEach(function(e) {
            var t = void 0;
            try {
                t = fs.readJsonSync(e)
            } catch (e) {}
            t && S.addToCustomStyleInterfaces(t)
        }), preferences.additionalCustomStyleInterfacesFilePath && fileImport.require("styleInterfaceSet", void 0, preferences.additionalCustomStyleInterfacesFilePath).then(function(e) {
            e.styleInterfaces.forEach(function(e) {
                S.addToCustomStyleInterfaces(e)
            })
        })
    }, S.updateKeepOpenDropDowns = function() {
        setTimeout(function() {
            $(".dropdown-menu .keep-open").on("click", function(e) {
                e.stopPropagation()
            })
        }, 100)
    }, S.updateTooltips = function(e) {
        S.removeOpenTooltips(), preferences.showTooltips && (e ? (r && clearTimeout(r), r = setTimeout(function() {
            $("[data-toggle-tooltip]").tooltip({
                animation: !1
            })
        }, 300)) : $("[data-toggle-tooltip]").tooltip({
            animation: !1
        }))
    }, S.removeOpenTooltips = function() {
        $(".tooltip").remove()
    }, S.disposeAllTooltips = function() {
        $("[data-toggle-tooltip]").tooltip("dispose")
    }, S.windowLayoutStates = {
        default: {
            name: "default",
            mainUiMapControlsMapcomp: !0,
            mapcompbar: 1,
            toolbar: 1,
            searchbar: 1,
            searchresults: 0,
            mainUiMap: 2,
            browserbar: 1,
            browser: 3,
            dropCallback: function(e) {
                browserControllerScope().importGeoJsonFromFile(e)
            }
        },
        busy: {
            name: "busy",
            busy: 2,
            busyfooter: 1,
            suppressFlyoutMenueLayoutStateChanges: !0
        },
        watcher: {
            name: "watcher",
            watcher: 2,
            watcherfooter: 1,
            suppressFlyoutMenueLayoutStateChanges: !0
        },
        selectmapcomp: {
            name: "selectmapcomp",
            mainUiMapControlsMapcomp: !1,
            mapcompbar: 1,
            mapcomps: 3,
            selectmapcompfooter: 1,
            setCallback: function() {
                S.updateMapcompWrappers()
            },
            escapeKeyCallback: function(e) {
                S.resetToLastWindowLayoutState()
            }
        },
        createmapcomp: {
            name: "createmapcomp",
            mainUiMapControlsMapcomp: !1,
            mapcompbar: 0,
            mapcomps: 0,
            createmapcompheader: 1,
            createmapcompfooter: 1,
            searchbar: 1,
            mainUiMap: 2,
            createmapcomp: 1,
            browserbar: 0,
            browser: 0,
            onlineSearchResultClicked: function(e, t, r) {
                setTimeout(function() {
                    mainUiMapHelpers.fitToFeature(e)
                }, 100), e.properties.name && (S.newMapcompWrapper.comp.name = getUniqueName(S.mapcompWrappers.map(function(e) {
                    return e.comp.name
                }), (e.properties.name_en || e.properties.name_int || e.properties.name_latin || e.properties.name) + " Mapcomp", !0, !0))
            },
            enterKeyCallback: function(e) {
                S.setWindowLayoutState("createmapcomp2")
            },
            escapeKeyCallback: function(e) {
                S.setWindowLayoutState("default"), mainUiMapHelpers.resetStyle()
            }
        },
        createmapcomp2: {
            name: "createmapcomp2",
            mainUiMapControlsMapcomp: !1,
            mapcompbar: 0,
            mapcomps: 0,
            createmapcompheader: 1,
            createmapcompfooter: 1,
            searchbar: 1,
            createmapcomp2colorbar: 1,
            mainUiMap: 2,
            createmapcomp2: 3,
            browserbar: 0,
            browser: 0,
            dropCallback: function(e) {
                S.setNewMapcompWrapperStyleInterfaceFromFile(e)
            },
            setCallback: function(e) {
                "createmapcomp" == e && S.applyStyleInterfaceToNewMapcompWrapper(getDefaultStyleInterface())
            },
            onlineSearchResultClicked: function(e, t, r) {
                setTimeout(function() {
                    mainUiMapHelpers.fitToFeature(e)
                }, 100)
            },
            enterKeyCallback: function(e) {
                S.createMapcomp(S.newMapcompWrapper, S.selectedMapcompPreset), mainUiMapHelpers.resetStyle()
            },
            escapeKeyCallback: function(e) {
                S.setWindowLayoutState("default"), mainUiMapHelpers.resetStyle()
            }
        },
        setupmapcomp: {
            name: "setupmapcomp",
            mainUiMapControlsMapcomp: !1,
            mapcompbar: 0,
            mapcomps: 0,
            searchbar: 0,
            searchresults: 0,
            mainUiMap: 0,
            createmapcomp: 0,
            browserbar: 0,
            browser: 0,
            setupmapcompheader: 1,
            setupmapcomp: 3,
            setupmapcompfooter: 1,
            dropCallback: function(e) {},
            enterKeyCallback: function(e) {
                S.applyMapcompSettings(!0)
            },
            escapeKeyCallback: function(e) {
                S.cancelMapcompSettings(!0)
            }
        },
        editstyleinterface: {
            name: "editstyleinterface",
            mainUiMapControlsMapcomp: !1,
            editstyleinterfaceheader: 1,
            editstyleinterfacecolorbar: 1,
            mainUiMap: 2,
            editstyleinterface: 4,
            editstyleinterfacefooter: 1,
            dropCallback: function(e) {
                S.setSetupStyleInterfaceFromFile(e)
            },
            enterKeyCallback: function(e) {
                S.applyStyleInterfaceSettings()
            },
            escapeKeyCallback: function(e) {
                S.cancelStyleInterfaceSettings()
            }
        },
        editlabelinterface: {
            name: "editlabelinterface",
            mainUiMapControlsMapcomp: !1,
            editlabelinterfaceheader: 1,
            editlabelinterface: 3,
            editlabelinterfacefooter: 1,
            enterKeyCallback: function(e) {
                S.applyMapcompLabelSettings()
            },
            escapeKeyCallback: function(e) {
                S.cancelMapcompLabelSettings()
            }
        },
        editdrawingoptions: {
            name: "editdrawingoptions",
            mainUiMapControlsMapcomp: !1,
            editdrawingoptionsheader: 1,
            editdrawingoptions: 3,
            editdrawingoptionsfooter: 1,
            dropCallback: function(e) {
                drawingOptionsControllerScope().setDrawingOptionsToEditFromFile(e)
            },
            enterKeyCallback: function(e) {
                drawingOptionsControllerScope().applyEditDrawingOptions()
            },
            escapeKeyCallback: function(e) {
                drawingOptionsControllerScope().cancelEditDrawingOptions()
            }
        },
        duplicatemapcomp: {
            name: "duplicatemapcomp",
            mainUiMapControlsMapcomp: !1,
            duplicatemapcomp: 3,
            duplicatemapcompfooter: 1,
            enterKeyCallback: function(e) {
                S.duplicateMapcompFromDialog()
            },
            escapeKeyCallback: function(e) {
                S.setWindowLayoutState("default")
            }
        },
        onlinesearchactive: {
            name: "onlinesearchactive",
            mainUiMapControlsMapcomp: !1,
            mapcompbar: 1,
            mapcompbarShowOnlyName: !0,
            mapcomps: 0,
            toolbar: 1,
            searchbar: 1,
            searchresults: 4,
            mainUiMap: 2,
            onlinesearchfooter: 1,
            browserbar: 0,
            browser: 0,
            mainUiMapNotClickable: !0,
            leaveCallback: function(e) {
                mainUiMapHelpers.clearShowFeatures()
            },
            setCallback: function(e) {
                mainUiMapHelpers.clearShowFeatures()
            },
            escapeKeyCallback: function(e) {
                S.clearOnlineSearch()
            }
        },
        reversegeocodeactive: {
            name: "reversegeocodeactive",
            mainUiMapControlsMapcomp: !1,
            mapcompbar: 1,
            mapcompbarShowOnlyName: !0,
            mapcomps: 0,
            toolbar: 1,
            mainUiMap: 2,
            reversegeocoderesults: 3,
            onlinesearchfooter: 1,
            leaveCallback: function(e) {
                mainUiMapHelpers.clearShowFeatures()
            },
            setCallback: function(e) {
                mainUiMapHelpers.clearShowFeatures()
            },
            escapeKeyCallback: function(e) {
                S.clearOnlineSearch()
            }
        },
        editfeatureproperties: {
            name: "editfeatureproperties",
            mainUiMapControlsMapcomp: !1,
            mainUiMap: 2,
            editfeatureproperties1: 1,
            editfeatureproperties2: 3,
            editfeaturepropertiesfooter: 1,
            enterKeyCallback: function(e) {
                S.applyEditFeatureProperties()
            },
            escapeKeyCallback: function(e) {
                S.cancelEditFeatureProperties()
            }
        },
        selectdownloadfeatureset: {
            name: "selectdownloadfeatureset",
            mainUiMapControlsMapcomp: !1,
            selectdownloadfeaturesetheader: 1,
            selectdownloadfeatureset: 3,
            selectdownloadfeaturesetfooter: 1,
            escapeKeyCallback: function(e) {
                S.resetToLastWindowLayoutState()
            }
        },
        preferences: {
            name: "preferences",
            mainUiMapControlsMapcomp: !1,
            preferences: 3,
            preferencesheader: 1,
            preferencesfooter: 1,
            setCallback: function() {
                S.watchPreferencesActive = !0
            },
            dropCallback: function(e) {
                S.importPreferences(e, S.preferencesToEdit)
            },
            enterKeyCallback: function(e) {
                S.applyPreferencesToEdit(), resetToLastWindowLayoutState()
            },
            escapeKeyCallback: function(e) {
                S.resetToLastWindowLayoutState()
            }
        },
        projects: {
            name: "projects",
            mainUiMapControlsMapcomp: !1,
            projects: 3,
            projectsheader: 1,
            projectsfooter: 1,
            escapeKeyCallback: function(e) {
                S.resetToLastWindowLayoutState()
            }
        },
        diagrams: {
            name: "diagrams",
            mainUiMapControlsMapcomp: !1,
            diagrams: 3,
            diagramsheader: 1,
            diagramsfooter: 1,
            escapeKeyCallback: function(e) {
                S.cancelCreateDiagram()
            },
            enterKeyCallback: function(e) {
                S.applyCreateDiagram()
            }
        },
        labelAndDrawingOptionsMapcompBlacklists: {
            name: "labelAndDrawingOptionsMapcompBlacklists",
            mainUiMapControlsMapcomp: !1,
            labelAndDrawingOptionsMapcompBlacklists: 3,
            labelAndDrawingOptionsMapcompBlacklistsheader: 1,
            labelAndDrawingOptionsMapcompBlacklistsfooter: 1,
            escapeKeyCallback: function(e) {
                S.cancelEditLabelAndDrawingOptionsMapcompBlacklists()
            },
            enterKeyCallback: function(e) {
                S.applyEditLabelAndDrawingOptionsMapcompBlacklists()
            }
        }
    }, S.busyTitle = "busy...", S.busyDescription = "", S.busyPercentage = 100;
    var a = ["default"];
    S.collapseVars = {}, S.copyStrToClipboard = function(e) {
        try {
            copyStrToClipboard(e), aespwrapper.aesp.notify("'" + e + "' copied to clipboard", {
                duration: 1.5
            }), setTimeout(function() {
                S.resizeIntervalFix()
            }, 1700)
        } catch (e) {}
    };

    function i(e) {
        "default" == e ? a = ["default"] : e != a[a.length - 1] && a.push(e)
    }
    var n, s, o, l, p;
    S.setWindowLayoutState = function(e, t) {
        var r = S.windowLayoutStates[e];
        r && (i(e), S.windowLayoutState.leaveCallback && S.windowLayoutState.leaveCallback(r.name), r.setCallback && r.setCallback(S.windowLayoutState.name), S.safeApply(function() {
            S.windowLayoutState = r, t && isFunction(t) && t(), setTimeout(function() {
                S.updateMainUiMapMapcompView()
            }, 100)
        }))
    }, S.setWindowLayoutStateBusy = function(e, t, r, a, o, n) {
        i("busy"), S.windowLayoutState = S.windowLayoutStates.busy, S.safeApply(function() {
            S.busyTitle = e || "busy...", S.busyColorType = a || 0, S.busyDescription = t || "", S.busyPercentage = null != r ? r : 100, S.busyCancel = o || null, S.busyCancelBtnText = n || "Cancel"
        })
    }, S.resetToLastWindowLayoutState = function() {
        S.setWindowLayoutState(function() {
            a.splice(a.length - 1, 1);
            for (var e = S.windowLayoutState.name, t = a[a.length - 1];
                "busy" == t || t == e;) a.splice(a.length - 1, 1), t = a[a.length - 1];
            return t
        }() || "default")
    }, S.resetWindowLayoutStateBusy = function() {
        "busy" == S.windowLayoutState.name && S.resetToLastWindowLayoutState()
    }, S.toggleWindowLayoutState = function(e) {
        var t = S.windowLayoutState.name; - 1 < e.indexOf(t) ? S.setWindowLayoutState(e.concat(e)[e.indexOf(t) + 1]) : S.setWindowLayoutState(e[0])
    }, S.resizeInterval, S.resizeTimeout, S.resizeIntervalFix = function() {
        function e() {
            t = 0, clearInterval(S.resizeInterval)
        }
        var t = 0;
        S.resizeInterval && e(), S.resizeInterval = setInterval(function() {
            mainUiMap.resize(), 3 <= ++t && e()
        }, 1e3), S.resizeTimeout && clearTimeout(S.resizeTimeout), S.resizeTimeout = setTimeout(function() {
            S.windowLayoutState.browser && browserControllerScope().updateDisplayItems(), mainUiMap.resize(), S.updateTooltips(!0), S.updateKeepOpenDropDowns()
        }, 150)
    }, S.$watch("windowLayoutState", function(e, t) {
        e.mainUiMapControlsMapcomp && t.mainUiMapControlsMapcomp != e.mainUiMapControlsMapcomp && mapcompNavControllerScope().setMainUiMapViewToMapcompView(S.selectedMapcompWrapper), S.safeApply(function() {
            S.windowLayoutState = e, S.resizeIntervalFix()
        })
    }, !0), S.setWindowLayoutStateBusy("starting..."), S.onlineSearchString = "", S.onlineSearchPending = !1, S.onlineSearchResults = [], S.showOnlineSearchResultsAddOptions = !0, S.windowLayoutStateNameBeforeOnlineSearch = "default", S.onlineSearchResultsOnEnter = function() {}, S.onlineSearchPendingColorType = 0, S.$watch("onlineSearchString", function(o) {
        if (S.onlineSearchResultsOnEnter = function() {}, S.onlineSearchPendingColorType = 0, S.onlineSearchPending = !0, o.length < 1) S.clearOnlineSearch();
        else {
            if (o.length < 3) return;
            "onlinesearchactive" != S.windowLayoutState.name && "reversegeocodeactive" != S.windowLayoutState.name && (S.windowLayoutStateNameBeforeOnlineSearch = S.windowLayoutState.name), S.windowLayoutStates[S.windowLayoutStateNameBeforeOnlineSearch].onlineSearchResultClicked ? S.showOnlineSearchResultsAddOptions = !1 : S.showOnlineSearchResultsAddOptions = !0, S.setWindowLayoutState("onlinesearchactive"), S.windowLayoutState.mapcompbar = S.showOnlineSearchResultsAddOptions ? 1 : 0, S.windowLayoutState.toolbar = S.showOnlineSearchResultsAddOptions ? 1 : 0, s && clearTimeout(s), s = setTimeout(function() {
                var a, t = n = (new Date).getTime();
                (function() {
                    if (a = geojsonHelpers.parseFeature(o)) return Promise.resolve([a]);
                    if (0 == o.indexOf("osm:")) {
                        var r = o.replace("osm:", "");
                        return S.safeApply(function() {
                            S.onlineSearchPendingColorType = overpass.parseOsmId(r) ? 1 : 2
                        }), new Promise(function(t, e) {
                            S.onlineSearchResultsOnEnter = function() {
                                S.safeApply(function() {
                                    S.onlineSearchPendingColorType = 0
                                }), overpass.getById(r).then(function(e) {
                                    e.properties || (e.properties = {}), e.properties.GEOlayersDisplayName = geojsonHelpers.getFeatureName(e), e.properties.GEOlayersDisplayName2 = r, t([e])
                                }).catch(e)
                            }
                        })
                    }
                    var e, t = S.isMapcompWrapperSelected() && S.selectedMapcompWrapper.data.language || preferences.defaultLanguage || {
                        ISO639: "en"
                    };
                    return "default" !== S.windowLayoutStateNameBeforeOnlineSearch && (e = function(e) {
                        return !(e.disableActionOptions && e.fullGeometryRequired)
                    }), activeOnlineSearchApis({
                        addSeparators: !0,
                        featureFilter: e
                    }).getFeaturesByAddress(S.selectedMapcompWrapper, o, {
                        language: t
                    })
                })().then(function(e) {
                    return Promise.resolve(e)
                }).then(function(e) {
                    "onlinesearchactive" == S.windowLayoutState.name && t == n && (S.showSearchResultNames(e), S.safeApply(function() {
                        S.onlineSearchResults = e, S.onlineSearchPending = !1, setTimeout(function() {
                            mainUiMap.resize()
                        }, 100)
                    }), 0 < e.length && setTimeout(function() {
                        mainUiMapHelpers.fitToFeatures(e), S.updateTooltips()
                    }, 100))
                }).catch(function(e) {
                    simpleAlert(e), S.clearOnlineSearch()
                })
            }, 800)
        }
    }), S.showSearchResultNames = function(e, a) {
        var t = e.filter(function(e) {
            return "separator" != e.type
        }).map(function(e, t) {
            var r = geojsonHelpers.convertToPoint(e);
            return r.properties = {
                name: e.properties.GEOlayersDisplayName + " (" + (t + 1) + ")",
                index: t,
                isFirst: e == a,
                show: !e.alibiFeature
            }, r
        }).filter(function(e) {
            return e.properties.show
        });
        a && t.sort(function(e, t) {
            return (e.properties.isFirst ? -1 / 0 : 0) + e.properties.index - ((t.properties.isFirst ? -1 / 0 : 0) + t.properties.index)
        }), mainUiMapHelpers.addFeatureSymbols(t, "onlineSearchResults")
    }, S.searchResultMouseLeave = function(e) {
        o && clearTimeout(o)
    }, S.searchResultMouseEnter = function(t, e) {
        o && clearTimeout(o), o = setTimeout(function() {
            function e(e) {
                preferences.showSearchFeaturesOnHover && (!e.fullGeometryRequired && (geojsonHelpers.isFeaturePolygon(e) || geojsonHelpers.isFeatureLinestring(e) || geojsonHelpers.isFeaturePoint(e) || geojsonHelpers.isFeaturecollection(e)) ? (e.properties.osm_type && "node" != e.properties.osm_type && (e = geojsonHelpers.getBboxFeature(e)), mainUiMapHelpers.showFeatures([e], preferences.showBboxOnPreviewMap)) : mainUiMapHelpers.clearShowFeatures())
            }
            "onlinesearchactive" === S.windowLayoutState.name ? (mainUiMapHelpers.fitToFeature(t), S.showSearchResultNames(S.onlineSearchResults, t), e(t)) : "reversegeocodeactive" === S.windowLayoutState.name && e(t)
        }, 150)
    }, S.onlineSearchResultClicked = function(t, e, r) {
        if (cancelBubble(r), S.windowLayoutStates[S.windowLayoutStateNameBeforeOnlineSearch].onlineSearchResultClicked) S.windowLayoutStates[S.windowLayoutStateNameBeforeOnlineSearch].onlineSearchResultClicked(t, e, r), S.clearOnlineSearch();
        else if (t.fullGeometryRequired) browserControllerScope().addGeoJSONtoBrowserPending(function(e) {
            return activeOnlineSearchApis().getFullGeometryFeature(t, e)
        }), S.clearOnlineSearch();
        else switch (e) {
            case "download":
                browserControllerScope().addGeoJSONtoBrowserPending(function(e) {
                    return activeOnlineSearchApis().getFullGeometryFeature(t, e)
                }), isCtrlOrMetaKeypressed(r) || S.clearOnlineSearch();
                break;
            case "label":
                S.addLabel(S.selectedMapcompWrapper, S.selectedLabelTemplate, t);
                break;
            case "draw":
                S.setWindowLayoutStateBusy("downloading Feature"), activeOnlineSearchApis().getFullGeometryFeature(t, function(e) {
                    S.setWindowLayoutStateBusy("downloading Feature", void 0, e.percentage)
                }).then(function(e) {
                    S.drawFeaturesToSelectedOrNewMapcomp(e, S.selectedDrawingOption, !1, !1)
                }).catch(function(e) {
                    S.resetToLastWindowLayoutState(), simpleAlert("Can't draw Feature", e.message)
                });
                break;
            case "setView":
                S.fitMapcompView(S.selectedMapcompWrapper, t);
                break;
            default:
                mapcompHelpers.isMapcompWrapper(S.selectedMapcompWrapper) && (S.isMainUiMapSyncedWithMapcompIndependentFromWindowState() ? S.fitMapcompView(S.selectedMapcompWrapper, t) : mainUiMapHelpers.fitToFeature(t)), isCtrlOrMetaKeypressed(r) || S.clearOnlineSearch()
        }
    }, S.clearOnlineSearch = function() {
        S.safeApply(function() {
            S.onlineSearchPending = !1, S.onlineSearchResults = [], S.onlineSearchString = "", S.reverseGeocodeResults = []
        }), S.showSearchResultNames([]), mainUiMapHelpers.removeReverseGeocodeMarker(), S.setWindowLayoutState(S.windowLayoutStateNameBeforeOnlineSearch)
    }, S.reverseGeocodeResults = [], S.reverseGeocodeCoordinate = void 0, S.reverseGeocodePending = !1, S.reverseGeocode = function(t) {
        var e;
        S.windowLayoutState.mainUiMapNotClickable || !S.windowLayoutState.searchbar && "reversegeocodeactive" != S.windowLayoutState.name || ("reversegeocodeactive" != S.windowLayoutState.name && "onlinesearchactive" != S.windowLayoutState.name && (S.windowLayoutStateNameBeforeOnlineSearch = S.windowLayoutState.name), S.windowLayoutStates[S.windowLayoutStateNameBeforeOnlineSearch].onlineSearchResultClicked ? S.showOnlineSearchResultsAddOptions = !1 : S.showOnlineSearchResultsAddOptions = !0, S.reverseGeocodeCoordinate = t, S.reverseGeocodePending = !0, mainUiMapHelpers.addReverseGeocodeMarker(t), S.setWindowLayoutState("reversegeocodeactive"), S.windowLayoutState.mapcompbar = S.showOnlineSearchResultsAddOptions ? 1 : 0, S.windowLayoutState.toolbar = S.showOnlineSearchResultsAddOptions ? 1 : 0, e = S.isMapcompWrapperSelected() && S.selectedMapcompWrapper.data.language || preferences.defaultLanguage || {
            ISO639: "en"
        }, activeOnlineSearchApis({
            addSeparators: !0
        }).getFeaturesByLatLon(t.lat, t.lng, e).then(function(e) {
            e.push(geojsonHelpers.getFeatureFromLatLon([t.lat, t.lng])), S.safeApply(function() {
                S.reverseGeocodePending = !1, S.reverseGeocodeResults = e, S.updateTooltips(), setTimeout(function() {
                    mainUiMap.resize(), mainUiMap.panTo(t)
                }, 100)
            })
        }).catch(function(e) {
            S.reverseGeocodePending = !1, S.reverseGeocodeCoordinate = void 0, simpleAlert("Reverse Geocoding Error", e)
        }))
    }, S.mainUiMapClicked = function(e, t, r) {
        l && clearTimeout(l), r.originalEvent.altKey || "reversegeocodeactive" == S.windowLayoutState.name ? S.reverseGeocode(e) : l = setTimeout(function() {
            S.windowLayoutState.browser && browserControllerScope().selectByCoordinateAndBbox(e, t, r)
        }, 300)
    }, S.mainUiMapDblClicked = function(e, t, r) {
        l && clearTimeout(l), S.reverseGeocode(e)
    }, S.mainUiMapRightClicked = function(e, t, r) {}, S.reverseGeocodeMainUiMapCenter = function() {
        S.reverseGeocode(mainUiMap.getCenter())
    }, S.mapcompPresets = (getDirFiles(gl.userPath + "mapcomppresets", !0) || []).filter(function(e) {
        return ".aep" == path.extname(e)
    }).map(function(e) {
        return {
            path: e,
            name: replaceAll(path.basename(e, ".aep"), "_", " "),
            imagePath: pathToUri(path.dirname(e) + path.sep + path.basename(e, ".aep") + ".jpg")
        }
    }), S.selectedMapcompPreset = S.mapcompPresets[0], S.selectMapcompPreset = function(e) {
        S.selectedMapcompPreset = e
    }, S.mapcompWrappers = [], S.selectedMapcompWrapper = {}, S.isMapcompWrapperSelected = function() {
        return mapcompHelpers.isMapcompWrapper(S.selectedMapcompWrapper)
    }, S.selectMapcompWrapper = function(e, t) {
        mapcompHelpers.isMapcompWrapper(e) && (t && hostInterfaceAE.revealItem(e.containingComp), S.safeApply(function() {
            S.selectedMapcompWrapper = e, S.updateSelectedLabelTemplate(), S.updateSelectedDrawingOption(), mapcompNavControllerScope().setMainUiMapViewToMapcompView(e, !0), mapcompNavControllerScope().updateMapcompSyncGlobally(), S.updateMainUiMapMapcompView(e)
        }))
    }, S.clearMapcompWrapperSelection = function() {
        S.clearMainUiMapMapcompView(), S.windowLayoutState.mainUiMapControlsMapcomp && mainUiMapHelpers.resetStyle(!0), S.safeApply(function() {
            S.selectedMapcompWrapper = {}, S.highlightMapcompListIcon = 3
        })
    }, S.mapcompSortTypes = ["name", "layerorder", "linked"], S.toggleMapcompSortType = function(e) {
        var t;
        e && "toggle" != e ? t = S.mapcompSortTypes.indexOf(e) : (t = S.mapcompSortTypes.indexOf(preferences.sortMapcompsType), ++t >= S.mapcompSortTypes.length && (t = 0)), t = Math.max(0, t), preferences.sortMapcompsType = S.mapcompSortTypes[t], S.updateMapcompWrappers()
    }, S.mapcompSortLinkageDepthsByMapcomp = [], S.updateMapcompWrappers = function(l, p) {
        var c = setTimeout(function() {
                S.safeApply(function() {
                    S.mapcomplistShowProgressbar = !0
                })
            }, 750),
            o = S.mapcompWrappers;
        return new Promise(function(s, e) {
            hostInterfaceAE.getMapcompWrappers().then(function(r) {
                var a = !1;
                return o && o.length && r.forEach(function(t) {
                    o.forEach(function(e) {
                        t.comp.id == e.comp.id && (t.comp.name == e.comp.name && t.containingComp.name == e.containingComp.name && t.containingComp.id == e.containingComp.id && t.layer.name == e.layer.name || (a = !0))
                    })
                }), a ? new Promise(function(t, e) {
                    Promise.all(r.map(function(e) {
                        return hostInterfaceAE.repairMapcompExpressions(e)
                    })).then(function() {
                        return hostInterfaceAE.getMapcompWrappers()
                    }).then(function(e) {
                        t(e)
                    }).catch(function(e) {
                        t(r)
                    })
                }) : Promise.resolve(r)
            }).then(function(a) {
                if (S.mapcompSortLinkageDepthsByMapcomp = [], "layerorder" == preferences.sortMapcompsType) a.sort(function(e, t) {
                    return 1e6 * e.containingComp.name.localeCompare(t.containingComp.name) + e.layer.index - t.layer.index
                });
                else if ("linked" == preferences.sortMapcompsType) {
                    var e, o = [],
                        t = 100,
                        n = !0;
                    for (a.sort(function(e, t) {
                            return t.comp.name.localeCompare(e.comp.name)
                        }).forEach(function(e) {
                            e.canCollapse = !1
                        }); a.length && 0 < t;) t--, a.forEach(function(e) {
                        if (n) mapcompHelpers.getLinkRefMapcomp(e, a) || (o = [e].concat(o), e.linkageDepth = 0);
                        else
                            for (var t = 0; t < o.length; t++) {
                                var r = o[t];
                                if (r.comp.id == e.data.linkMapcompId) {
                                    r.canCollapse = !0, o.splice(t + 1, 0, e), e.linkageDepth = r.linkageDepth + 1;
                                    break
                                }
                            }
                    }), n = !1, a = a.filter(function(e) {
                        return -1 == o.map(function(e) {
                            return e.comp.id
                        }).indexOf(e.comp.id)
                    });
                    for (var r = o.length - 1; 0 <= r; r--) {
                        (e = o[r]).iconByLinkageDepths = e.iconByLinkageDepths || [], e.iconByLinkageDepths[e.linkageDepth] = e.iconByLinkageDepths[e.linkageDepth] || "L";
                        for (var i = r - 1; 0 <= i && (o[i].iconByLinkageDepths = o[i].iconByLinkageDepths || [], !(o[i].linkageDepth < e.linkageDepth)); i--) o[i].linkageDepth == e.linkageDepth ? o[i].iconByLinkageDepths[e.linkageDepth] = "E" : o[i].iconByLinkageDepths[e.linkageDepth] = "I"
                    }
                    S.updateCollapseMapcomps(o), a = o
                }
                S.$apply(function() {
                    if (0 < a.length) {
                        if (S.selectedMapcompWrapper && S.selectedMapcompWrapper.comp || S.selectMapcompWrapper(a[0], p), l) {
                            for (var e = 0; e < a.length; e++)
                                if (a[e].comp && a[e].comp.id == l) {
                                    S.selectMapcompWrapper(a[e], p);
                                    break
                                }
                        } else if (S.selectedMapcompWrapper && S.selectedMapcompWrapper.comp) {
                            for (var t = a[0], e = 0; e < a.length; e++)
                                if (a[e].comp && a[e].comp.id == S.selectedMapcompWrapper.comp.id) {
                                    t = a[e];
                                    break
                                } S.selectMapcompWrapper(t, p)
                        }
                    } else S.clearMapcompWrapperSelection();
                    S.mapcompWrappers = a, S.additionalMapcompStyleInterfaces = [], S.additionalMapcompLabelInterfaces = [], a.forEach(function(e) {
                        var t = e.styleInterface;
                        getItemById(customStyleInterfaces, t.id) || getItemById(defaultStyleInterfaces, t.id) && !(-1 < preferences.hideDefaultStyleInterfacesIds.indexOf(t.id)) || getItemById(S.additionalMapcompStyleInterfaces, t.id) || S.additionalMapcompStyleInterfaces.push(t);
                        var r = e.data.mapcompLabelInterface;
                        getItemById(defaultMapcompLabelInterfaces, r.id) || S.additionalMapcompLabelInterfaces.push(r)
                    }), S.updateTooltips(!0), c && clearTimeout(c), S.mapcomplistShowProgressbar = !1, s(S.selectedMapcompWrapper)
                })
            }).catch(function(e) {
                glLogger.log(e), S.safeApply(function() {
                    c && clearTimeout(c), S.mapcomplistShowProgressbar = !1
                })
            })
        })
    }, S.toggleCollapseMapcomp = function(e) {
        e.canCollapse && (e.data.isCollapsed = !e.data.isCollapsed, S.updateCollapseMapcomps(), hostInterfaceAE.updateMapPivot(e).catch(glLogger.error))
    }, S.updateCollapseMapcomps = function(e) {
        e = e || S.mapcompWrappers;
        var t = !1,
            r = 0;
        e.forEach(function(e) {
            e.collapseHide = !1
        }), e.forEach(function(e) {
            t && e.linkageDepth > r && (e.collapseHide = !0), t && e.linkageDepth <= r && (t = !1), !t && e.canCollapse && e.data.isCollapsed && (t = !0, r = e.linkageDepth)
        })
    }, S.newProject = function() {
        hostInterfaceAE.newProject().then(function() {
            baseControllerScope().modalCreateMapcomp()
        }).catch(glLogger.log)
    }, S.importProject = function() {
        AEfilePickerPromise("Please select a After Effects Project", ["aep", "aet"], !1, "importAeProject").then(function(e) {
            return S.setWindowLayoutStateBusy("Importing Project..."), hostInterfaceAE.importProject(e)
        }).then(function(e) {
            e.length ? S.setWindowLayoutState("selectmapcomp") : S.setWindowLayoutState("default")
        }).catch(function(e) {
            S.resetToLastWindowLayoutState(), simpleAlert("Project can't be imported", e.message)
        })
    }, S.openProject = function() {
        AEfilePickerPromise("Please select a After Effects Project", ["aep", "aet"], !1, "importAeProject").then(function(e) {
            return openProjectAndShowMapcompWrappers(e)
        }).then(function() {
            S.setWindowLayoutState("selectmapcomp")
        }).catch(function(e) {
            simpleAlert("Project can't be imported", e.message)
        })
    }, S.modalCreateMapcomp = function() {
        new Promise(function(t, e) {
            var r = {};
            hostInterfaceAE.run("getActiveComp").then(function(e) {
                t(mapcompHelpers.mapcompWrapperFactory(void 0, e, r, getDefaultStyleInterface()))
            }).catch(function(e) {
                t(mapcompHelpers.mapcompWrapperFactory(void 0, {}, r, getDefaultStyleInterface()))
            })
        }).then(function(t) {
            S.safeApply(function() {
                mapcompHelpers.setMapcompWrapperViewFromMainUiMap(t), t.comp.name = getUniqueName(S.mapcompWrappers.map(function(e) {
                    return e.comp.name
                }), t.comp.name, !0, !0), S.newMapcompWrapper = t, S.setWindowLayoutState("createmapcomp")
            }), activeOnlineSearchApis().getCurrentViewDescription(t, "en").then(function(e) {
                S.safeApply(function() {
                    t.comp.name = getUniqueName(S.mapcompWrappers.map(function(e) {
                        return e.comp.name
                    }), e ? e + " Mapcomp" : "Mapcomp", !0, !0)
                })
            }).catch(glLogger.log)
        })
    }, S.styleInterfacePreAction = function(e) {
        if (!e.errorSpecialDlg) return !e.errorLink || (confirm(e.errorMsg, e.errorLinkMsg, void 0, e.errorLinkBtn).then(function() {
            S.openInDefaultBrowser(e.errorLink)
        }).catch(glLogger.log), !1);
        modalsControllerScope()[e.errorSpecialDlg]()
    }, S.setNewMapcompWrapperStyleInterfaceFromActiveComp = function() {
        S.getColorsFromActiveComp().then(function(e) {
            S.newMapcompWrapper.styleInterface.baseColors && S.newMapcompWrapper.styleInterface.baseColors.length || (S.newMapcompWrapper.styleInterface = getDefaultStyleInterface());
            var t = JSON.parse(JSON.stringify(S.newMapcompWrapper.styleInterface));
            t.name = "Comp Colors", mapStyler.applyBaseColors(t, e), S.addToCustomStyleInterfaces(t), S.applyStyleInterfaceToNewMapcompWrapper(t)
        }).catch(function(e) {
            simpleAlert("Can't apply Comp Colors", e && e.message)
        })
    }, S.setNewMapcompWrapperStyleInterfaceFromFile = function(e) {
        fileImport.require(["styleInterface", "colors"], !1, e).then(function(e) {
            if (e.styleInterface) var t = e.styleInterface;
            else {
                if (!e.colors) {
                    t = null;
                    throw new Error("no colors or style interface imported")
                }
                if (S.newMapcompWrapper.styleInterface.baseColors && S.newMapcompWrapper.styleInterface.baseColors.length || (S.newMapcompWrapper.styleInterface = getDefaultStyleInterface()), !S.newMapcompWrapper.styleInterface.baseColors || !S.newMapcompWrapper.styleInterface.baseColors.length) throw new Error("There is no Mapcomp Imagery available that supports dynamic colors.");
                (t = JSON.parse(JSON.stringify(S.newMapcompWrapper.styleInterface))).name = "Imported Colors", mapStyler.applyBaseColors(t, e.colors)
            }
            t && (S.addToCustomStyleInterfaces(t), S.applyStyleInterfaceToNewMapcompWrapper(t))
        }).catch(function(e) {
            simpleAlert("Colors can't be applied", e && e.message)
        })
    }, S.newMapcompWrapperStyleInterfaceClicked = function(e) {
        S.styleInterfacePreAction(e) && e.id == S.newMapcompWrapper.styleInterface.id ? S.modalEditStyleInterface(S.newMapcompWrapper.styleInterface).then(S.applyStyleInterfaceToNewMapcompWrapper).catch(S.applyStyleInterfaceToNewMapcompWrapper) : S.applyStyleInterfaceToNewMapcompWrapper(e)
    }, S.applyStyleInterfaceToNewMapcompWrapper = function(e) {
        S.safeApply(function() {
            mapcompHelpers.applyStyleInterface(S.newMapcompWrapper, e), S.setMainUiMapStyleToNewMapcompWrapper(), S.updateTooltips(!0)
        })
    }, S.setMainUiMapStyleToNewMapcompWrapper = function() {
        mainUiMapHelpers.setStyleInterface(S.newMapcompWrapper.styleInterface)
    }, S.applyBaseColorPresetToStyleInterface = mapStyler.applyBaseColorPreset, S.applyNextBaseColorPreset = mapStyler.applyNextBaseColorPreset, S.refreshStyleInterfaceId = mapStyler.refreshStyleInterfaceId, S.originalMapcompWrapper, S.setupMapcompWrapper, S.additionalMapcompStyleInterfaces = [], S.additionalMapcompLabelInterfaces = [], S.staticAdditionalMapcompStyleInterfaces = [], S.staticAdditionalMapcompLabelInterfaces = [], S.providerAttributionPixelSizes = {}, S.modalSetupMapcomp = function(e, t) {
        t.stopPropagation(), S.staticAdditionalMapcompStyleInterfaces = JSON.parse(JSON.stringify(S.additionalMapcompStyleInterfaces)), S.staticAdditionalMapcompLabelInterfaces = [JSON.parse(JSON.stringify(e.data.mapcompLabelInterface))], S.originalMapcompWrapper = JSON.parse(JSON.stringify(e)), S.setupMapcompWrapper = JSON.parse(JSON.stringify(e)), S.setupMapcompWrapperNewDur = e.comp.duration, S.updateProviderAttributionPixelSizes(), S.refreshMatchingLabelTemplateInterfaces(), hostInterfaceAE.revealMapcomp(e), S.setWindowLayoutState("setupmapcomp")
    }, S.applyMapcompWrapperToHost = function(e) {
        p && clearTimeout(p), p = setTimeout(function() {
            hostInterfaceAE.updateMapPivot(e).catch(glLogger.error)
        }, 300)
    }, S.applyStyleInterfaceToSetupMapcompWrapper = function(e) {
        e.id != S.setupMapcompWrapper.styleInterface.id && S.safeApply(function() {
            mapcompHelpers.applyStyleInterface(S.setupMapcompWrapper, e), S.refreshMatchingLabelTemplateInterfaces(!0), S.applyMapcompSettings()
        })
    }, S.updateProviderAttributionPixelSizes = function() {
        S.providerAttributionPixelSizes = {
            safeX: Math.floor(S.setupMapcompWrapper.data.providerAttributionSafeX * S.setupMapcompWrapper.comp.width),
            safeY: Math.floor(S.setupMapcompWrapper.data.providerAttributionSafeY * S.setupMapcompWrapper.comp.height),
            size: Math.floor(S.setupMapcompWrapper.data.providerAttributionFontSize * S.setupMapcompWrapper.comp.height),
            logoMaxHeight: Math.floor(S.setupMapcompWrapper.data.providerAttributionMaxLogoHeight * S.setupMapcompWrapper.comp.height)
        }
    }, S.setProviderattributionAlignment = function(e) {
        S.setupMapcompWrapper.data.providerAttributionAlignment = e, S.refreshProviderattributionLayers()
    }, S.refreshProviderattributionLayers = function() {
        S.setupMapcompWrapper.data.providerAttributionSafeX = S.providerAttributionPixelSizes.safeX / S.setupMapcompWrapper.comp.width, S.setupMapcompWrapper.data.providerAttributionSafeY = S.providerAttributionPixelSizes.safeY / S.setupMapcompWrapper.comp.height, S.setupMapcompWrapper.data.providerAttributionFontSize = S.providerAttributionPixelSizes.size / S.setupMapcompWrapper.comp.height, S.setupMapcompWrapper.data.providerAttributionMaxLogoHeight = 1.8 * S.providerAttributionPixelSizes.size / S.setupMapcompWrapper.comp.height, hostInterfaceAE.refreshProviderattributionLayers(S.setupMapcompWrapper).catch(glLogger.log)
    }, S.matchingLabelColorPresets = [], S.getMatchingLabelTemplateInterfaces = function(f, d) {
        return new Promise(function(u, e) {
            var m = [];
            mapboxGlTileRenderer.getStyleInterfaceImageColorsAndLuma(f.styleInterface, f).then(function(e) {
                d && hostInterfaceAE.refreshProviderattributionLayers(f, e.luma).catch(glLogger.log);
                var r, a, o, t = null,
                    n = null,
                    i = null,
                    s = null,
                    l = null;
                e.colors.forEach(function(e) {
                    (!t || t.population < e.population) && (t = e), (!n || colorLogic.getLumaFromColor(n.color) < colorLogic.getLumaFromColor(e.color)) && (n = e), (!i || colorLogic.getLumaFromColor(i.color) > colorLogic.getLumaFromColor(e.color)) && (i = e), (!l || colorLogic.getSaturationFromColor(l.color) > colorLogic.getSaturationFromColor(e.color)) && (l = e), (!s || colorLogic.getSaturationFromColor(s.color) < colorLogic.getSaturationFromColor(e.color)) && (s = e)
                }), e.luma < 128 ? (r = [{
                    color: {
                        r: 255,
                        g: 255,
                        b: 255,
                        a: 1
                    }
                }, {
                    color: t.color
                }], a = [{
                    color: {
                        r: 255,
                        g: 255,
                        b: 255,
                        a: 1
                    }
                }, {
                    color: i.color
                }], o = null, n != i && (o = [{
                    color: n.color
                }, {
                    color: i.color
                }])) : (r = [{
                    color: {
                        r: 0,
                        g: 0,
                        b: 0,
                        a: 1
                    }
                }, {
                    color: t.color
                }], a = [{
                    color: {
                        r: 0,
                        g: 0,
                        b: 0,
                        a: 1
                    }
                }, {
                    color: n.color
                }], o = null, n != i && (o = [{
                    color: i.color
                }, {
                    color: n.color
                }]));
                var p = null;
                l && s && n != s && l != s && (p = [{
                    color: s.color
                }, {
                    color: l.color
                }]);

                function c(e, t, r, a) {
                    (e = JSON.parse(angular.toJson(e))).colors = t, e.name = r + " " + a, e.id = "mli" + a.substr(0, 3) + String(e.creationIndex), mapcompHelpers.refreshMapcompLabelInterfaceId(e), m.push(e);
                    var o = t.map(function(e) {
                        return e.color
                    }); - 1 == S.matchingLabelColorPresets.map(JSON.stringify).indexOf(JSON.stringify(o)) && S.matchingLabelColorPresets.push(o), -1 == S.matchingLabelColorPresets.map(JSON.stringify).indexOf(JSON.stringify([o[1], o[0]])) && S.matchingLabelColorPresets.push([o[1], o[0]])
                }
                S.matchingLabelColorPresets = [], S.defaultMapcompLabelInterfaces.forEach(function(e) {
                    var t;
                    getItemById(m, e.creationIndex, "creationIndex") || (t = ["Contur", "Shadow"][e.creationIndex], angular.toJson(r) != angular.toJson(a) && c(e, a, t, "Contrast"), c(e, r, t, "Populated"), o && c(e, o, t, "Numb"), p && c(e, p, t, "Vibrant"))
                }), u(m)
            }).catch(function(e) {
                glLogger.error("getMatchingLabelTemplateInterfaces", e), u(S.defaultMapcompLabelInterfaces)
            })
        })
    }, S.refreshMatchingLabelTemplateInterfaces = function(e) {
        S.getMatchingLabelTemplateInterfaces(S.setupMapcompWrapper, e).then(function(e) {
            S.safeApply(function() {
                S.matchingMapcompLabelInterfaces = e, S.updateTooltips(!0)
            })
        }).catch(glLogger.log)
    }, S.applyMapcompLabelInterfaceToSetupMapcompWrapper = function(e) {
        S.setupMapcompWrapper.data.mapcompLabelInterface.id != e.id && (S.safeApply(function() {
            mapcompHelpers.applyMapcompLabelInterface(S.setupMapcompWrapper, e), hostInterfaceAE.applyMapcompLabelTemplateInterface(S.setupMapcompWrapper, e), S.applyMapcompSettings()
        }), S.staticAdditionalMapcompLabelInterfaces = [])
    }, S.applyLanguage = function(e, t) {
        e.data.language = t, hostInterfaceAE.updateMapPivot(e).catch(glLogger.error), hostInterfaceAE.previewAtTime(e, void 0, !0)
    }, S.cancelMapcompSettings = function(t) {
        JSON.stringify(S.originalMapcompWrapper) != JSON.stringify(S.setupMapcompWrapper) ? (t && S.setWindowLayoutStateBusy("setup Mapcomp..."), mapcompHelpers.setMapcompStatus(S.originalMapcompWrapper, -1), Promise.all([hostInterfaceAE.updateMapPivot(S.originalMapcompWrapper, S.originalMapcompWrapper.styleInterface), hostInterfaceAE.previewAtTime(S.originalMapcompWrapper, void 0, !0)]).then(function() {
            return S.setupMapcompWrapper.data.providerAttributionAlignment == S.originalMapcompWrapper.data.providerAttributionAlignment && S.setupMapcompWrapper.data.providerAttributionFontSize == S.originalMapcompWrapper.data.providerAttributionFontSize && S.setupMapcompWrapper.data.providerAttributionSafeX == S.originalMapcompWrapper.data.providerAttributionSafeX && S.setupMapcompWrapper.data.providerAttributionSafeY == S.originalMapcompWrapper.data.providerAttributionSafeY && S.setupMapcompWrapper.data.providerAttributionMaxLogoHeight == S.originalMapcompWrapper.data.providerAttributionMaxLogoHeight || hostInterfaceAE.refreshProviderattributionLayers(S.originalMapcompWrapper).catch(glLogger.log), S.updateMapcompWrappers()
        }).then(function() {
            t && S.setWindowLayoutState("default")
        }).catch(function(e) {
            glLogger.error("cancelMapcompSettings", e), t && S.setWindowLayoutState("default")
        })) : t && S.setWindowLayoutState("default")
    }, S.applyMapcompSettings = function(t) {
        t && S.setWindowLayoutStateBusy("setup Mapcomp..."), mapcompHelpers.setMapcompStatus(S.setupMapcompWrapper, -1), Promise.all([S.changeRelatedMapcompsDuration(S.setupMapcompWrapper, S.setupMapcompWrapperNewDur), hostInterfaceAE.updateMapPivot(S.setupMapcompWrapper, S.setupMapcompWrapper.styleInterface, S.setupMapcompWrapper.comp.name), hostInterfaceAE.previewAtTime(S.setupMapcompWrapper, void 0, !0)]).then(function() {
            return S.setupMapcompWrapper.data.providerAttributionAlignment != S.originalMapcompWrapper.data.providerAttributionAlignment && hostInterfaceAE.refreshProviderattributionLayers(S.setupMapcompWrapper).catch(glLogger.log), S.updateMapcompWrappers()
        }).then(function() {
            t && S.setWindowLayoutState("default")
        }).catch(function(e) {
            glLogger.error("applyMapcompSettings", e), t && S.setWindowLayoutState("default")
        })
    }, S.changeRelatedMapcompsDuration = function(t, r) {
        var e = mapcompHelpers.getAllRelatedLinkedMapcomps(t, S.mapcompWrappers).filter(function(e) {
            return parseInt(1e4 * t.comp.duration) === parseInt(1e4 * e.comp.duration)
        }).map(function(t) {
            return new Promise(function(e) {
                hostInterfaceAE.changeMapcompDuration(t, r).then(e).catch(e)
            })
        });
        return e.length ? Promise.all(e) : Promise.resolve()
    }, S.repairExpressions = function() {
        Promise.all(S.mapcompWrappers.map(function(e) {
            return hostInterfaceAE.repairMapcompExpressions(e)
        })).catch(glLogger.error)
    }, S.previewAtTime = function(e, t) {
        hostInterfaceAE.previewAtTime(e, t)
    }, S.finalize = function(e, t) {
        cancelBubble(t), (e = e || (t.shiftKey ? S.mapcompWrappers : mapcompHelpers.getAllRelatedLinkedMapcomps(S.selectedMapcompWrapper, S.mapcompWrappers))) instanceof Array || (e = [e]);
        var r = {
            onlyCurrentFrame: isCtrlOrMetaKeypressed(t),
            previewQuality: t.altKey,
            onlyWorkArea: preferences.finalizeOnlyWorkArea
        };
        modalsControllerScope().finalize(e, r)
    }, S.toggleMapcompFinalizationMapcompLabels = function(e, t) {
        cancelBubble(t), hostInterfaceAE.updateMapPivot(e).catch(glLogger.error), e.data.mapcompLabels && 0 === e.status.id && hostInterfaceAE.previewAtTime(e)
    }, S.toggleMapcompFinalizationImagery = function(e, t) {
        cancelBubble(t), hostInterfaceAE.updateMapPivot(e).catch(glLogger.error), e.data.imagery && 0 === e.status.id && hostInterfaceAE.previewAtTime(e)
    }, S.revealMapcomp = function(e) {
        hostInterfaceAE.revealMapcomp(e, "toggle")
    }, S.applyMainUiMapViewToMapcomp = function(e) {
        e.view.latitude = mainUiMap.getCenter().lat, e.view.longitude = mainUiMap.getCenter().lng, e.view.zoom = clip(mapcompNavControllerScope().zoomVal1 + mapcompNavControllerScope().zoomVal2, 0, gl.globalMaxZoom), e.view.bearing = 360 - mainUiMap.getBearing(), e.view.pitch = mainUiMap.getPitch();
        var t = zoomDiffByResolution(512, e.comp.height);
        e.view.zoom < t && (e.view.zoom = t, e.view.latitude = 0, e.view.longitude = 0, e.view.bearing = 0, e.view.pitch = 0)
    }, S.highlightMapcompListIcon = 3, S.decHighlightMapcompListIcon = function() {
        S.highlightMapcompListIcon--
    }, S.createMapcomp = function(t, r) {
        mapcompHelpers.setMapcompWrapperViewFromMainUiMap(t), S.setWindowLayoutStateBusy("creating mapcomp..."), S.getMatchingLabelTemplateInterfaces(t).then(function(e) {
            return t.styleInterface.labelInterfaceHint ? (e = e.filter(function(e) {
                return e.creationIndex == t.styleInterface.labelInterfaceHint - 1
            }))[0] && (t.styleInterface.requiredStyleSourceVars && -1 < t.styleInterface.requiredStyleSourceVars.indexOf("neVectorV2TileJson") ? e[0].dataApi = "naturalearth2tiles" : t.styleInterface.requiredStyleSourceVars && -1 < t.styleInterface.requiredStyleSourceVars.indexOf("omtVectorV3LiteTileJson") && (e[0].dataApi = "openmaptilesLite"), mapcompHelpers.applyMapcompLabelInterface(t, e[0], !0)) : t.data.mapcompLabels = !1, t.containingComp.id = null, hostInterfaceAE.createMapcomp(t, r && r.path || void 0)
        }).then(function(e) {
            return t = e, S.updateMapcompWrappers(t.comp.id)
        }).then(function() {
            S.setWindowLayoutState("default"), mapcompNavControllerScope().setMainUiMapViewToMapcompView(t, !0), mapcompNavControllerScope().highlightSetViewKeyframes = !0, S.updateLabelTemplates(0), hostInterfaceAE.refreshProviderattributionLayers(S.selectedMapcompWrapper).catch(glLogger.log), hostInterfaceAE.loadProjectData(gl.projectDataDrawingOptionsName).catch(function(e) {
                drawingOptionHelpers.getDrawingOptionsSetFromMapcomp(t).then(function(e) {
                    S.setDrawingOptions(e), hostInterfaceAE.saveProjectData(gl.projectDataDrawingOptionsName, e).catch(glLogger.error)
                })
            }), S.showMapTilerTrialNotice(t).then(function() {
                userHints.showSorted("afterCreatingMapcomp")
            }), S.highlightMapcompListIcon = 3
        }).catch(function(e) {
            S.setWindowLayoutState("default"), glLogger.error("createMapcomp", e)
        })
    }, S.showMapTilerTrialNotice = function(e) {
        return e && mapStyler.isStyleInterfaceUsingGEOlayersMapdata(e.styleInterface) && ("trialData" === licensingOptions.subscriptionPayloadType || "freeTrial" === licensingOptions.subscriptionPayloadType) ? licensingOptions.subscriptionTrialDaysLeft ? new Promise(function(e) {
            confirmOnce("MapTiler Imagery", "Your Mapcomp is using Imagery powered by MapTiler. You can check it out for " + licensingOptions.subscriptionTrialDaysLeft + " more day" + (1 < licensingOptions.subscriptionTrialDaysLeft ? "s" : "") + ". Afterwards you'll have to purchase one of their plans to use it.\nOf course you can still use GEOlayers without additional cost.\nIt is just an easy way to license styized and custom maps for your commercial and non-commercial projects.", "Got it", "More Info").then(function() {
                S.openInDefaultBrowser(S.getLink("purchaseMaptilerMapdata")), e(!0)
            }).catch(function() {
                e(!1)
            })
        }) : new Promise(function(e) {
            confirmOnce("MapTiler Imagery", "Your Mapcomp is using Imagery powered by MapTiler. After a free trial period you'll have to purchase one of their plans to use it.\nOf course you can still use GEOlayers without additional cost.\nIt is just an easy way to license styized and custom maps for your commercial and non-commercial projects.", "Got it", "More Info").then(function() {
                S.openInDefaultBrowser(S.getLink("purchaseMaptilerMapdata")), e(!0)
            }).catch(function() {
                e(!1)
            })
        }) : Promise.resolve()
    }, S.removeMapcomp = function(e, t) {
        cancelBubble(t), S.setWindowLayoutStateBusy("Removing Mapcomp..."), hostInterfaceAE.removeMapcomp(e).then(function() {
            S.updateMapcompWrappers(), S.resetToLastWindowLayoutState()
        }).catch(function(e) {
            glLogger.error("removeMapcomp", e), S.resetToLastWindowLayoutState()
        })
    }, S.removeMapcomps = function(e, t) {
        cancelBubble(t), S.setWindowLayoutStateBusy("Removing Mapcomps..."), Promise.all(e.map(function(e) {
            return hostInterfaceAE.removeMapcomp(e)
        })).then(function() {
            S.updateMapcompWrappers(), S.resetToLastWindowLayoutState()
        }).catch(function(e) {
            glLogger.error("removeMapcomps", e), S.resetToLastWindowLayoutState()
        })
    }, S.confirmAndRemoveMapcomp = function(e, t) {
        var r = mapcompHelpers.getChildRelatedLinkedMapcomps(e, S.mapcompWrappers);
        1 < r.length ? modalsControllerScope().actionoptions("Remove Mapcomps", "The Mapcomp you want to remove has others linked to itself. Do you also want to remove them?", [{
            name: "Remove all linked Mapcomps",
            do: function() {
                S.removeMapcomps(r, t)
            },
            class: "btn-outline-primary"
        }, {
            name: "Remove only '" + e.comp.name + "'",
            do: function() {
                S.removeMapcomp(e, t)
            }
        }]) : confirm("Remove Mapcomp", "Are you sure you want to remove '" + e.comp.name + "' from your project?", "Cancel", "Remove").then(function() {
            S.removeMapcomp(e, t)
        }).catch(simpleAlert)
    }, S.duplicateMapcompOptions = {
        newName: "Copy",
        newNames: [],
        containingCompName: "Copy",
        withContainingComp: !0,
        duplicateMode: 0,
        linkMapcomp: !1,
        newSplitName: "Labels"
    }, S.getNewMapcompWrapperName = function(e) {
        return getUniqueName(S.mapcompWrappers.map(function(e) {
            return e.comp.name
        }).concat(S.mapcompWrappers.map(function(e) {
            return e.containingComp.name
        })), e, !0)
    }, S.duplicateMapcompDialog = function(e, t) {
        cancelBubble(t), S.duplicateMapcompOptions.mapcompWrapper = e, S.duplicateMapcompOptions.mapcompWrappers = mapcompHelpers.getMapcompsInComp(e.containingComp, S.mapcompWrappers), S.duplicateMapcompOptions.newName = S.getNewMapcompWrapperName(e.comp.name), S.duplicateMapcompOptions.newSplitName = e.comp.name + " Labels", S.duplicateMapcompOptions.newNames = S.duplicateMapcompOptions.mapcompWrappers.map(function(e) {
            return {
                name: S.getNewMapcompWrapperName(e.comp.name),
                id: e.comp.id
            }
        }), S.duplicateMapcompOptions.containingCompName = S.getNewMapcompWrapperName(e.containingComp.name), S.setWindowLayoutState("duplicatemapcomp")
    }, S.duplicateMapcompFromDialog = function() {
        switch (S.duplicateMapcompOptions.duplicateMode) {
            case 0:
                S.setWindowLayoutStateBusy("Duplicating Comps..."), hostInterfaceAE.duplicateMapcompWithContainingComp(S.duplicateMapcompOptions.mapcompWrapper, S.duplicateMapcompOptions.containingCompName, S.duplicateMapcompOptions.newNames).then(function(e) {
                    return S.updateMapcompWrappers(e.comp.id, !0)
                }).then(function() {
                    S.setWindowLayoutState("selectmapcomp")
                }).catch(function(e) {
                    glLogger.error("duplicateMapcompWithContainingComp", e), S.setWindowLayoutState("selectmapcomp")
                });
                break;
            case 1:
                S.setWindowLayoutStateBusy("Duplicating Mapcomp..."), hostInterfaceAE.duplicateMapcomp(S.duplicateMapcompOptions.mapcompWrapper, S.duplicateMapcompOptions.newName, {
                    linkMapcomp: S.duplicateMapcompOptions.linkMapcomp
                }).then(function(e) {
                    return S.updateMapcompWrappers(e.comp.id, !0)
                }).then(function() {
                    S.setWindowLayoutState("selectmapcomp")
                }).catch(function(e) {
                    glLogger.error("duplicateMapcomp", e), S.setWindowLayoutState("selectmapcomp")
                });
                break;
            case 2:
                S.setWindowLayoutStateBusy("Splitting Mapcomp...");
                var e = S.duplicateMapcompOptions.mapcompWrapper;
                hostInterfaceAE.splitMapcompWrapper(e, {
                    labelsMapcompWrapperName: S.duplicateMapcompOptions.newSplitName
                }).then(function() {
                    return S.updateMapcompWrappers(e.comp.id, !0)
                }).then(function() {
                    S.setWindowLayoutState("selectmapcomp")
                }).catch(function(e) {
                    glLogger.error("splitMapcompWrapper", e), S.setWindowLayoutState("selectmapcomp")
                })
        }
    }, S.createLinkedWaterMaskMapcomp = function(t) {
        var e, r, a;
        (e = t && t.styleInterface && t.styleInterface.requiredStyleSourceVars && -1 < t.styleInterface.requiredStyleSourceVars.indexOf("neVectorV2TileJson") ? getFromDefaultStyleInterfaces("waterMaskNe") : getFromDefaultStyleInterfaces("waterMask")) && mapcompHelpers.isMapcompWrapper(t) && (S.setWindowLayoutStateBusy("Creating Water Mask Mapcomp..."), r = {}, delete(a = JSON.parse(JSON.stringify(t.comp))).id, a.name = gl.waterMaskMapcompDefaultName, hostInterfaceAE.createMapcomp(mapcompHelpers.mapcompWrapperFactory(a, t.containingComp, {
            linkMapcompId: t.comp.id,
            mapcompLabels: !1,
            providerAttributionAlignment: "none"
        }, e)).then(function(e) {
            return hostInterfaceAE.waterMaskMapcompSetupAfterCreation(e)
        }).then(function(e) {
            return (r.hasBeenSetMatte = e) && t.data.mapcompLabels ? hostInterfaceAE.splitMapcompWrapper(t, {
                removeEffects: !0
            }) : Promise.resolve(!1)
        }).then(function(e) {
            return r.hasBeenSplitted = !!e, S.updateMapcompWrappers(t.comp.id)
        }).then(function() {
            S.setWindowLayoutState("default"), userHints.show("afterCreatingWaterMask")
        }).catch(function(e) {
            S.setWindowLayoutState("default"), simpleAlert("Can't create Water Mask Mapcomp", e && e.message)
        }))
    }, S.draw3DBuildings = function(a, o) {
        S.setWindowLayoutStateBusy("Drawing 3D Buildings"), mapboxGlTileRenderer.getBuildingsFromMapcompView(a, 768, !0).then(function(e) {
            var t = [drawingOptionHelpers.add3DBuildingTransformers(JSON.parse(JSON.stringify(o)))],
                r = {
                    drawInsideMapcomp: !1,
                    autoStrokeWidth: preferences.drawingGlobalAutoStrokeWidth,
                    simplify: preferences.drawingGlobalSimplify,
                    simplyfyByZoomRange: preferences.drawingGlobalSimplifyByZoomRange,
                    useTopoSimplificationIfPossible: preferences.useTopoSimplificationIfPossible,
                    simplificationZoomOffset: preferences.simplificationZoomOffset,
                    individualLayers: preferences.drawingGlobalIndividualLayers,
                    autoChangeRenderer: preferences.drawingGlobalAutoChangeRenderer,
                    addTrimPaths: !1,
                    absoluteZScale: 200,
                    dateBorderCopy: !1,
                    dashThreshold: preferences.drawingDashThreshold,
                    castsShadows: preferences.drawingMaterialOptionCastsShadows,
                    acceptsShadows: preferences.drawingMaterialOptionAcceptsShadows,
                    lockLayerTransforms: preferences.drawingGlobalLockLayerTransforms
                };
            return hostInterfaceAE.drawFeatures(a, e, t, r, function(r) {
                var a = geojsonHelpers.getVerticiesNr(r),
                    o = r.features.length;
                return o > 2 * gl.maxFeaturesToDrawWithoutConfirmation || a > gl.maxVerticiesToDrawWithoutConfirmation ? new Promise(function(e, t) {
                    confirm("Whooops", "You're trying to draw " + String(o) + " Feature" + (1 < o ? "s" : "") + " with " + String(a) + " verticies. This may take a while and will slow down After Effects quite a lot." + (preferences.drawingGlobalSimplify ? "" : "You can switch on geometry simplification to reduce the number of verticies.") + " Do you want to procceed?").then(function() {
                        e(r)
                    }).catch(t)
                }) : Promise.resolve(r)
            })
        }).then(function(e) {
            S.resetToLastWindowLayoutState()
        }).catch(function(e) {
            S.resetToLastWindowLayoutState(), simpleAlert("Can't draw 3D Buildings", e && e.message)
        })
    }, S.create3DLandscape = function() {
        var e = getFilesInDirectory(gl.basePath + "support_files" + path.sep + "3dLandscapeSetup" + path.sep, /\.aep|aet$/);
        modalsControllerScope().create3DLandscape(e.map(function(t) {
            return {
                name: path.basename(t, ".aep"),
                do: function() {
                    var e;
                    e = t, S.setWindowLayoutStateBusy("Create 3D Landscape"), hostInterfaceAE.create3DLandscapeSetup(e, {
                        compSpecs: modalsControllerScope().create3DLandscapeCompSpecs,
                        texturemapSize: modalsControllerScope().create3DLandscapeTexturemapSize,
                        heightmapSize: modalsControllerScope().create3DLandscapeHeightmapSize
                    }).then(function(e) {
                        return e.length && hostInterfaceAE.revealMapcomp(e[0]), S.updateMapcompWrappers(e.length && e[0].comp.id || void 0)
                    }).then(function() {
                        preferences.sortMapcompsType = "linked", preferences.labelingGlobalUseLinkedMaster = !0, preferences.drawingGlobalUseLinkedMaster = !0, userHints.show("afterCreating3dLandscape"), S.resetToLastWindowLayoutState()
                    }).catch(function(e) {
                        S.resetToLastWindowLayoutState(), simpleAlert("Can't create 3D Landscape", e && e.message)
                    })
                },
                class: "btn-outline-primary"
            }
        }))
    }, S.exportStyleInterface = function(e) {
        delete(e = angular.copy(e)).sourceFilePath;
        var t = encodeURI(e.name || "Map Imagery Style");
        fileExport.do(e, t).then(function(e) {
            simpleAlert("Done!", "Find your File here: " + e)
        }).catch(glLogger.error)
    }, S.pickLocalUriMaskForRasterInterface = function(y) {
        simpleAlert("Pick local tile", "Please select a tile image inside a tile directory. The directory should have the following structure: .../{zoomlevel}/{x}/{y}.png"), AEfilePickerPromise("Please select a tile image inside a tile directory.", ["png", "jpg", "jpeg", "webp"], !1, "localTileDir").then(function(e) {
            function t(e) {
                var t = Number(e);
                return String(t) === e
            }
            var r = pathToUri(e),
                a = r.split("/"),
                o = a.length,
                n = r.split("/").splice(0, o - 3).join("/"),
                i = a[o - 1].split(".")[0],
                s = a[o - 1].split(".")[1],
                l = a[o - 2],
                p = a[o - 3];
            if (t(p) && t(l) && t(i)) {
                a[o - 1] = "{y}." + s, a[o - 2] = "{x}", a[o - 3] = "{z}";
                var c = a.join("/");
                S.safeApply(function() {
                    y.tileUri = c
                });
                var u = new Image;
                u.onload = function() {
                    S.safeApply(function() {
                        y.tileSize = Math.max(u.width, u.height) || 512
                    })
                }, u.src = r;
                for (var m, f, d = fileUriToPath(a.filter(function(e, t) {
                        return t < a.length - 2
                    }).join("/")), g = gl.globalMaxZoom; 0 <= g; g--) try {
                    var h = d.replace("{z}", g);
                    fs.accessSync(h), m = g;
                    break
                } catch (e) {}
                for (g = 0; g <= gl.globalMaxZoom; g++) try {
                    h = d.replace("{z}", g);
                    fs.accessSync(h), f = g;
                    break
                } catch (e) {}
                S.safeApply(function() {
                    y.minzoom = f || 0, y.maxzoom = m || y.maxzoom
                }), fileImport.require("json", void 0, n + "/metadata.json").then(function(e) {
                    e.bounds instanceof Array && 4 === e.bounds.length && "number" == typeof e.bounds[0] && S.safeApply(function() {
                        y.bounds = e.bounds
                    }), "number" != typeof e.minzoom && !t(e.maxzoom) || S.safeApply(function() {
                        y.minzoom = Number(e.minzoom)
                    }), "number" != typeof e.maxzoom && !t(e.maxzoom) || S.safeApply(function() {
                        y.maxzoom = Number(e.maxzoom)
                    })
                }).catch(function(e) {
                    glLogger.log("no metadata file found", e)
                }), simpleAlert("Directory picked", "Great, a tile directory in the zoom range " + (f || 0) + "-" + (m || gl.globalMaxZoom) + " has been detected. If your tiles look messed up try to swap the {x} and {y} variable in the uri mask or select 'tms' instead of 'xyz' in the dropdown behind the uri mask.")
            } else simpleAlert("Wrong Directory?", "Looks like the file you selected is not in a directory with the following structure: .../{zoomlevel}/{x}/{y}." + s)
        }).catch(simpleAlert)
    }, S.getFromDefaultStyleInterfaces = getFromDefaultStyleInterfaces, S.getDefaultStyleInterface = getDefaultStyleInterface, S.setSetupStyleInterfaceFromFile = function(e) {
        fileImport.require(["styleInterface", "colors"], !1, e).then(function(e) {
            e.styleInterface ? S.setSetupStyleInterface(e.styleInterface) : e.colors && (S.setupStyleInterface.baseColors && S.setupStyleInterface.baseColors.length || S.setSetupStyleInterface(getDefaultStyleInterface()), mapStyler.applyBaseColors(S.setupStyleInterface, e.colors)), S.safeApply(function() {})
        }).catch(function(e) {
            simpleAlert("Map Imagery Style can't be applied", e && e.message)
        })
    }, S.canStyleInterfaceUpdateFromSrcUrl = function(e) {
        return fileImport.canUpdateFromSrcUrl(e)
    }, S.updateSetupStyleInterfaceFromSrcUrl = function() {
        fileImport.updateFromSrcUrl(S.setupStyleInterface).then(function(e) {
            S.setSetupStyleInterface(e), S.safeApply(function() {}), aespwrapper.aesp.notify("Updated from: " + fileImport.getSrcUrl(e).replace("http://", "").replace("https://", ""), {
                duration: 3
            })
        }).catch(function(e) {
            simpleAlert("Map Imagery Style can't be updated", e && e.message)
        })
    }, S.originalStyleInterface, S.setupStyleInterface, S.unwatchSetupStyleInterface, S.setSetupStyleInterface = function(e) {
        var r = !0;
        S.unwatchSetupStyleInterface && S.unwatchSetupStyleInterface(), S.unwatchSetupStyleInterface = S.$watch(function() {
            var e = angular.copy(S.setupStyleInterface);
            return delete e.sourceFilePath, delete e.id, e
        }, function(e, t) {
            r || (mapStyler.refreshStyleInterfaceId(S.setupStyleInterface), S.setupStyleInterfaceChanged = !0), r = !1, mainUiMapHelpers.setStyle(mapStyler.getMapboxStyleFromStyleInterface(S.setupStyleInterface))
        }, !0), S.safeApply(function() {
            S.setupStyleInterface = JSON.parse(JSON.stringify(e)), S.updateTooltips(!0)
        })
    }, S.setupStyleInterfaceChanged = !1, S.lastSavedStyleInterface, S.confirmAndRemoveCustomStyleInterface = function(e) {
        confirm("Remove custom Mapcomp Imagery?", "Do you really want to remove the Mapcomp Imagery Style '" + e.name + "'? This cannot be undone.", "Cancel", "Remove").then(function() {
            S.safeApply(function() {
                S.removeCustomStyleInterface(e)
            })
        }).catch(function() {})
    }, S.removeCustomStyleInterface = function(e) {
        var t = S.customStyleInterfaces.map(function(e) {
            return e.id
        }).indexOf(e.id); - 1 < t && (S.customStyleInterfaces.splice(t, 1), e.sourceFilePath && fs.unlink(e.sourceFilePath, function() {}))
    }, S.addNewCustomStyleInterface = function(t, r) {
        var a, o = c();
        S.modalEditStyleInterface(mapStyler.getUniversalRasterStyleInterface()).then(function(e) {
            return a = e, S.addToCustomStyleInterfaces(a), fileExport.do(a, o)
        }).then(function(e) {
            a.sourceFilePath = e, t && t(a)
        }).catch(function(e) {
            r && r(e)
        })
    }, S.importCustomStyleInterfaces = function(e) {
        fileImport.require(["styleInterfaceSet"], !0, e).then(function(e) {
            var t = [];
            return e.data.forEach(function(e) {
                t = t.concat(e.styleInterfaces)
            }), Promise.all(t.map(function(e) {
                S.addToCustomStyleInterfaces(e);
                var t = c();
                return fileExport.do(e, t)
            }))
        }).catch(simpleAlert)
    }, S.exportCustomStyleInterfaces = function() {
        fileExport.do(S.customStyleInterfaces, "Imagery Styles", "styleInterfaceSet").then(function(e) {
            glLogger.log("exportCustomStyleInterfaces", e)
        }).catch(simpleAlert)
    }, S.confirmAndRemoveAllCustomStyleInterfaces = function(e) {
        confirm("Remove custom Mapcomp Imagery?", "Do you really want to remove all Custom Imagery Styles? This cannot be undone.", "Cancel", "Remove All").then(function() {
            S.safeApply(function() {
                S.removeAllCustomStyleInterfaces()
            })
        }).catch(function() {})
    }, S.removeAllCustomStyleInterfaces = function() {
        S.customStyleInterfaces.filter(function() {
            return !0
        }).forEach(function(e) {
            S.removeCustomStyleInterface(e)
        })
    };
    var c = function() {
        return S.customStyleInterfacesPath + path.sep + getUniqueIdStr() + ".json"
    };
    S.editAndSaveCustomStyleInterface = function(t) {
        var r, a = c();
        S.modalEditStyleInterface(angular.copy(t), {
            save: !1,
            remove: !1
        }).then(function(e) {
            return r = e, S.removeCustomStyleInterface(t), S.addToCustomStyleInterfaces(r), fileExport.do(r, a)
        }).then(function(e) {
            r.sourceFilePath = e
        }).catch(function() {})
    }, S.saveSetupStyleInterfaceToCustomStyleInterfaces = function() {
        function r() {
            return c()
        }
        var a = angular.copy(S.setupStyleInterface);
        (a.sourceFilePath ? new Promise(function(e, t) {
            confirm("Override existing Style?", "Do you want to override the existing Style or save it as a new one?", "Create new one", "Override").then(function() {
                S.removeCustomStyleInterface(S.lastSavedStyleInterface || S.originalStyleInterface), S.lastSavedStyleInterface = a, S.addToCustomStyleInterfaces(a), e(r())
            }).catch(function() {
                S.addToCustomStyleInterfaces(a), e(r())
            })
        }) : (S.addToCustomStyleInterfaces(a), Promise.resolve(r()))).then(function(e) {
            return delete a.sourceFilePath, fileExport.do(a, e)
        }).then(function(e) {
            S.setupStyleInterface.sourceFilePath = e, S.safeApply(function() {
                S.setupStyleInterfaceChanged = !1
            })
        }).catch(simpleAlert)
    }, S.modalEditStyleInterface = function(e, t) {
        t = extendObj({
            save: !0,
            remove: !0,
            import: !0,
            export: !0
        }, t || {});
        return S.modalEditStyleInterfaceShowOptions = t, S.originalStyleInterface = JSON.parse(JSON.stringify(e)), S.setSetupStyleInterface(e), S.setWindowLayoutState("editstyleinterface"), new Promise(function(t, e) {
            S.applyStyleInterfaceSettings = function() {
                var e = JSON.parse(JSON.stringify(S.setupStyleInterface));
                S.setupStyleInterfaceChanged && delete e.sourceFilePath, S.unwatchSetupStyleInterface(), S.setupStyleInterface = void 0, mainUiMapHelpers.resetStyle(), S.resetToLastWindowLayoutState(), t(e)
            }, S.cancelStyleInterfaceSettings = function() {
                S.unwatchSetupStyleInterface(), S.setupStyleInterface = void 0, mainUiMapHelpers.resetStyle(), S.resetToLastWindowLayoutState(), e(S.originalStyleInterface)
            }
        })
    }, S.editMapcompStyleInterface = function(t) {
        S.modalEditStyleInterface(t.styleInterface).then(function(e) {
            S.safeApply(function() {
                mapcompHelpers.applyStyleInterface(t, e)
            })
        }).catch(function(e) {})
    }, S.editSetupMapcompStyleInterface = function(t) {
        function r(e) {
            S.staticAdditionalMapcompStyleInterfaces = S.staticAdditionalMapcompStyleInterfaces.filter(function(e) {
                return !getItemById(customStyleInterfaces, e.id)
            }), getItemById(customStyleInterfaces, e.id) || getItemById(defaultStyleInterfaces, e.id) && !(-1 < preferences.hideDefaultStyleInterfacesIds.indexOf(e.id)) || getItemById(S.staticAdditionalMapcompStyleInterfaces, e.id) || S.staticAdditionalMapcompStyleInterfaces.push(e)
        }
        S.modalEditStyleInterface(t.styleInterface).then(function(e) {
            S.safeApply(function() {
                mapcompHelpers.applyStyleInterface(t, e), r(e), S.applyMapcompSettings(), S.refreshMatchingLabelTemplateInterfaces(!0), S.updateTooltips(!0)
            })
        }).catch(function(e) {
            r(e)
        })
    }, S.createTemplateLabelsFromMapcompLabels = function(e) {
        S.setWindowLayoutStateBusy("creating Template Labels..."), hostInterfaceAE.createTemplateLabelsFromMapcompLabels(e).then(function(e) {
            S.resetToLastWindowLayoutState(), e.length && simpleAlert("Label Templates created", "New Label Templates based on the selected Mapcomp Labels have been created. You will find them in your Label Template dropdown in the toolbar.")
        }).catch(function(e) {
            S.resetToLastWindowLayoutState(), simpleAlert("Label Templates can't be created", e && e.message)
        })
    }, S.editMapcompLabels = function(t) {
        S.modalEditMapcompLabels(t.data.mapcompLabelInterface, t).then(function(e) {
            S.safeApply(function() {
                mapcompHelpers.applyMapcompLabelInterface(t, e, !0), S.staticAdditionalMapcompLabelInterfaces = [e], S.updateTooltips(!0)
            }), hostInterfaceAE.updateMapPivot(t).catch(glLogger.error), hostInterfaceAE.previewAtTime(t, void 0, !0, !0)
        }).catch(glLogger.log)
    }, S.originalLabelInterface, S.setupLabelInterface, S.setupLabelInterfaceMapcompWrapper, S.mapcompLabelApis = mapcompLabelApi.all, S.mapcompLabelApiAvailable = mapcompLabelApi.available, S.selectLabelFeatureClasses = [], S.updateLabelFeatureClasses = function(e) {
        S.selectLabelFeatureClasses = mapcompLabelApi.get(e).classes.map(function(e) {
            return {
                name: e,
                selected: !0
            }
        }), S.selectLabelFeatureClasses.length && (S.selectLabelFeatureClasses = S.selectLabelFeatureClasses.concat([{
            name: "others",
            selected: !0
        }])), S.selectLabelFeatureClasses.forEach(function(e) {
            e.selected = !featureHelpers.isFeatureFilterMatching({
                properties: {
                    class: e.name
                }
            }, S.setupLabelInterface.excludeFilterStr)
        }), S.updateExcludeFilterStr()
    }, S.selectMapcompLabelDataApi = function(e) {
        S.setupLabelInterface.dataApi = e.id, S.updateLabelFeatureClasses(S.setupLabelInterface.dataApi)
    }, S.getSelectedDataApiName = function() {
        if (S.setupLabelInterface) {
            var e = getItemById(mapcompLabelApi.all, S.setupLabelInterface.dataApi).displayName;
            return e == (S.setupLabelInterface && mapcompLabelApi.get(S.setupLabelInterface.dataApi).displayName) ? e : e + " (not licensed)"
        }
        return getItemById(mapcompLabelApi.all, "none").displayName
    }, S.modalEditMapcompLabels = function(e, t) {
        return hostInterfaceAE.revealMapcompLabelTemplates(S.setupMapcompWrapper, !0), S.blockableMapcompLabels = S.recentMapcompLabelsByMapcompId["m" + String(t.comp.id)] || [], S.originalLabelInterface = JSON.parse(JSON.stringify(e)), S.setupLabelInterfaceMapcompWrapper = t, S.safeApply(function() {
            S.setupLabelInterface = JSON.parse(JSON.stringify(e)), S.updateLabelFeatureClasses(e.dataApi)
        }), hostInterfaceAE.getMapcompLabelTemplateColors(S.setupLabelInterfaceMapcompWrapper).then(function(e) {
            S.safeApply(function() {
                S.setupLabelInterface.colors = e
            })
        }), S.setWindowLayoutState("editlabelinterface"), new Promise(function(t, e) {
            S.applyMapcompLabelSettings = function() {
                hostInterfaceAE.getMapcompLabelTemplateSpecs(S.setupLabelInterfaceMapcompWrapper).then(function(e) {
                    S.setupLabelInterface.colors = e.colors, S.setupLabelInterface.usedFonts = e.fonts, S.setupLabelInterface.fontStyleHint = e.fontStyleHint, hostInterfaceAE.revealMapcompLabelTemplates(S.setupMapcompWrapper, !1), mapcompHelpers.refreshMapcompLabelInterfaceId(S.setupLabelInterface), S.resetToLastWindowLayoutState(), t(S.setupLabelInterface)
                })
            }, S.cancelMapcompLabelSettings = function() {
                hostInterfaceAE.setMapcompLabelTemplateColors(S.setupLabelInterfaceMapcompWrapper, S.originalLabelInterface.colors), hostInterfaceAE.revealMapcompLabelTemplates(S.setupMapcompWrapper, !1), S.resetToLastWindowLayoutState(), e(S.originalLabelInterface)
            }
        })
    }, S.applyNewMapcompLabelColors = function(r) {
        r && r.length && S.setupLabelInterface.colors.forEach(function(e, t) {
            e.color = r[t] || r[0]
        }), hostInterfaceAE.setMapcompLabelTemplateColors(S.setupLabelInterfaceMapcompWrapper, S.setupLabelInterface.colors)
    }, S.updateExcludeFilterStr = function() {
        var t = [];
        S.selectLabelFeatureClasses.forEach(function(e) {
            "others" != e.name ? e.selected || t.push("({class}=='" + e.name + "')") : e.selected || t.push("(" + mapcompLabelApi.get("openmaptiles").classes.map(function(e) {
                return "{class}!='" + e + "'"
            }).join("&&") + ")")
        }), S.setupLabelInterface.excludeFilterStr = t.join("||")
    }, S.recentMapcompLabelsByMapcompId = {}, S.addLabelInterfaceBlacklistName = function(t, r) {
        r ? S.safeApply(function() {
            t.namesBlacklist instanceof Array ? t.namesBlacklist.push(r) : t.namesBlacklist = [r]
        }) : modalsControllerScope().editData({
            Name: ""
        }, "Block Feature").then(function(e) {
            r = e.Name, S.safeApply(function() {
                t.namesBlacklist instanceof Array ? t.namesBlacklist.push(r) : t.namesBlacklist = [r]
            })
        }).catch(glLogger.log)
    }, S.removeLabelInterfaceBlacklistName = function(e, t) {
        e.namesBlacklist.splice(t, 1)
    }, S.editLabelInterfaceBlacklistName = function(r, a) {
        modalsControllerScope().editData({
            Name: r.namesBlacklist[a]
        }, "Block Feature").then(function(e) {
            var t = e.Name;
            r.namesBlacklist[a] = t
        }).catch(glLogger.log)
    }, S.purgeMapcompTileCache = function(e) {
        hostInterfaceAE.purgeMapcompTileCache(e).then(function(e) {
            var t = e.filter(function(e) {
                return !!e.error
            }).map(function(e) {
                return e.file
            });
            t.length && simpleAlert("File(s) couldn't be removed.", "The following files couldn't be removed:\n" + t.join("\n"))
        }).catch(glLogger.log)
    }, S.scriptingUnwatch = hostInterfaceAE.scriptingUnwatch, S.isMainUiMapSyncedWithMapcomp = function() {
        return S.windowLayoutState.mainUiMapControlsMapcomp && S.isMainUiMapSyncedWithMapcompIndependentFromWindowState()
    }, S.isMainUiMapSyncedWithMapcompIndependentFromWindowState = function() {
        return S.selectedMapcompWrapper.data && (S.selectedMapcompWrapper.data.syncGeo || S.selectedMapcompWrapper.data.syncZoom || S.selectedMapcompWrapper.data.syncRotation)
    }, S.labelTemplates = [], S.selectedLabelTemplate, S.labelTemplatesDropClicked = function() {
        S.updateLabelTemplates().then(function() {
            var e = $("#labelTemplatesFilterInput");
            e.focus(), e.select()
        })
    }, S.labelTemplatefilterStr = "", S.updateLabelTemplates = function(o) {
        return new Promise(function(a, e) {
            Promise.all([hostInterfaceAE.getLabelTemplates()]).then(function(e) {
                var t, r = e[0];
                S.selectedLabelTemplate && (t = S.selectedLabelTemplate.id), S.safeApply(function() {
                    S.labelTemplates = r, null != o && r.length - 1 >= o ? S.setSelectedLabelTemplate(r[o]) : (S.setSelectedLabelTemplate(), 0 < r.length && (t || 0 == t ? 0 == t ? S.setSelectedLabelTemplate() : S.setSelectedLabelTemplate(getItemById(r, t) || r[0]) : S.setSelectedLabelTemplate(r[0]))), a(r)
                })
            }).catch(glLogger.log)
        })
    }, S.setSelectedLabelTemplate = function(e, t) {
        t && (isCtrlOrMetaKeypressed(t) && cancelBubble(t), t.altKey && (cancelBubble(t), S.revealLabelTemplate(e)), t.shiftKey && (cancelBubble(t), S.revealLabelTemplateColorsComp(e))), S.selectedLabelTemplate = e || {
            comp: {
                name: "Null Layer",
                id: 0
            },
            id: 0
        }
    }, S.getLabelMapcompOrLinkedMaster = function(e) {
        return preferences.labelingGlobalUseLinkedMaster ? mapcompHelpers.getlinkedMaster("label", e, S.mapcompWrappers) : e
    }, S.getMissingDataFieldsForLabelTemplate = function(e, t) {
        return t && t.properties ? (e.dataFields || []).filter(function(e) {
            return "name" !== e.propertyName && t.properties && void 0 === t.properties[e.propertyName]
        }) : e.dataFields
    }, S.promptCompleteFeatureDataForLabelTemplate = function(t, a, o) {
        return S.getMissingDataFieldsForLabelTemplate(a, o).length ? new Promise(function(r, e) {
            modalsControllerScope().editLabelDataFields(t, a, {
                header: "Missing Label Data",
                noticeTop: "'" + geojsonHelpers.getFeatureName(o) + "' is missing the following data:",
                notice: "You can disable this dialog down below or in the preferences to simply keep missing data empty.",
                showPrefsCheckbox: !0,
                feature: o,
                viewName: ""
            }).then(function(e) {
                var t = JSON.parse(JSON.stringify(o));
                t.properties = extendObj(t.properties, e), r(t)
            }).catch(e)
        }) : Promise.resolve(o)
    }, S.addLabelToMapcompOrLinkedMaster = function(t, r, e, a, o) {
        return mapcompHelpers.isMapcompWrapper(t) ? (preferences.showPromptToCompleteFeatureDataForLabelTemplate ? S.promptCompleteFeatureDataForLabelTemplate(t, r, e) : Promise.resolve(e)).then(function(e) {
            return o.nameSubstitutionTable = preferences.mapcompLabelNameSubstitutions.concat(gl.additionalMapcompLabelNameSubstitutions), hostInterfaceAE.addLabel(S.getLabelMapcompOrLinkedMaster(t), r, e, a, o)
        }) : Promise.reject(new Error("No Mapcomp selected."))
    }, S.addLabel = function(e, t, r, a) {
        S.addLabelToMapcompOrLinkedMaster(e, t, r, a, {
            duration: preferences.featureAnimationDuration,
            rotateAlongPathSmoothing: preferences.rotateAlongPathSmoothing,
            featureAnimationDuration: preferences.featureAnimationDuration
        }).then(function() {
            a ? userHints.show("afterAddingLabelMoving") : userHints.show("afterAddingLabel")
        }).catch(function(e) {
            simpleAlert("Label can't be added", e.message)
        })
    }, S.revealLabelTemplate = function(e) {
        hostInterfaceAE.revealItem(e.comp, !0).catch(glLogger.log)
    }, S.revealLabelTemplateColorsComp = function(e) {
        hostInterfaceAE.revealLabelTemplateColorsComp(e.comp, !0).catch(glLogger.log)
    }, S.addLabelTemplate = function() {
        hostInterfaceAE.addLabelTemplate().then(function() {
            S.updateLabelTemplates(S.labelTemplates.length)
        }).catch(function(e) {
            simpleAlert("Label Template can't be created", e.message)
        })
    }, S.addLabelTemplateProject = function() {
        AEfilePickerPromise("Please select a Label Template Project", ["aep", "aet"], !1, "addLabelTemplateProject").then(hostInterfaceAE.addLabelTemplateProject).then(function() {
            S.updateLabelTemplates()
        }).catch(function(e) {
            simpleAlert("Label Template can't be created", e.message)
        })
    }, S.showDownloadableLabelTemplateProjects = function() {
        S.collapseVars.isRecentProjectsCollapsed = !0, S.collapseVars.isDownloadProjectsCollapsed = !1, S.projectsFilterStr = "Label Template project", S.setWindowLayoutState("projects", function() {
            setTimeout(function() {
                var e = document.getElementById("sampleProjectsCollapseDiv");
                e && e.scrollIntoView()
            }, 100)
        })
    }, S.showDownloadableSampleProjects = function() {
        S.collapseVars.isRecentProjectsCollapsed = !0, S.collapseVars.isDownloadProjectsCollapsed = !1, S.projectsFilterStr = "", S.setWindowLayoutState("projects", function() {
            setTimeout(function() {
                var e = document.getElementById("sampleProjectsCollapseDiv");
                e && e.scrollIntoView()
            }, 100)
        })
    }, S.showRecentProjects = function() {
        S.collapseVars.isRecentProjectsCollapsed = !1, S.collapseVars.isDownloadProjectsCollapsed = !0, S.setWindowLayoutState("projects", function() {
            setTimeout(function() {
                var e = document.getElementById("recentProjectsCollapseDiv");
                e && e.scrollIntoView()
            }, 100)
        })
    }, S.addLabelsToBrowserSelection = function(t, r, a, o) {
        S.setWindowLayoutStateBusy("labeling Features...");
        var e = browserControllerScope().getSelectedItems(!0);
        o && geojsonHelpers.addFeatureTimeOffsetProps(e), promiseSerial(e.map(function(e) {
            return function() {
                return S.addLabelToMapcompOrLinkedMaster(t, r, e, a, {
                    duration: preferences.featureAnimationDuration,
                    rotateAlongPathSmoothing: preferences.rotateAlongPathSmoothing,
                    featureAnimationDuration: preferences.featureAnimationDuration,
                    useFeatureTimes: o
                })
            }
        })).then(function() {
            S.resetWindowLayoutStateBusy(), a ? userHints.show("afterAddingLabelMoving") : o ? userHints.show("afterAddingLabelOffsetTime") : userHints.show("afterAddingLabel")
        }).catch(function(e) {
            S.resetWindowLayoutStateBusy(), simpleAlert("Labels can't be added", e)
        })
    }, S.swapSelectedLabels = function(e, t) {
        hostInterfaceAE.swapSelectedLabels(e, t, {
            featureAnimationDuration: preferences.featureAnimationDuration
        }).catch(function(e) {
            simpleAlert("Label can't be swapped", e.message)
        })
    }, S.createManualLabel = function(r, a) {
        r = r || S.selectedMapcompWrapper, a = a || S.selectedLabelTemplate;
        var e = baseControllerScope().getLabelMapcompOrLinkedMaster(r);
        hostInterfaceAE.createLocationPicker(e), modalsControllerScope().editLabelDataFields(r, a, {
            confirmBtnText: "Add Label",
            notice: "Notice that you can drag around the 'Location Picker' layer to position the Label."
        }).then(function(t) {
            hostInterfaceAE.getLocationPickerGeoPosAndRemove(e || r).then(function(e) {
                t.lat = e[1], t.lon = e[0], baseControllerScope().addLabel(r, a, turf.point(e, t))
            }).catch(function() {
                t.lat = r.view.latitude, t.lon = r.view.longitude, baseControllerScope().addLabel(r, a, turf.point([r.view.longitude, r.view.latitude], t))
            })
        }).catch(function(e) {
            hostInterfaceAE.removeLocationPicker()
        })
    }, S.addCanvasShapeLayer = function(e) {
        hostInterfaceAE.addCanvasShapeLayer(e, {
            drawInsideMapcomp: preferences.drawingGlobalDrawInsideMapcomp
        }).catch(function(e) {
            simpleAlert("Shape layer can't be added", e.message)
        })
    }, S.addArrowLayer = function(e, t) {
        var r, a, o, n, i, s, l, p;
        0 <= compareVersionStr(gl.hostVersion.split("x")[0], "17.1.1") ? (t = t || S.selectedDrawingOption, r = drawingOptionHelpers.getColors([S.selectedDrawingOption]).map(function(e) {
            return e.color
        }), a = e && e.comp.height / 36 || 30, o = t.stroke.addStroke ? Math.max(a / 5, t.stroke.strokeWidth) : a, n = t.stroke.addStroke && t.stroke.dashVal * o / t.stroke.strokeWidth && o / t.stroke.dashVal || 0, i = t.stroke.addStroke && t.stroke.dashVal && t.stroke.dashSpeed || 0, s = !(!n || t.stroke.fillGaps), l = r[0] || [0, 1, .82, 1], p = s ? l : r[1] || void 0, hostInterfaceAE.addCanvasShapeLayer(e, {
            drawInsideMapcomp: preferences.drawingGlobalDrawInsideMapcomp,
            arrowSetup: !0,
            arrowOptions: {
                color: l,
                color2: p,
                startAniDur: .5,
                trimStart: 0,
                trimEnd: 100,
                trimOffset: 0,
                width: o,
                autoWidth: preferences.drawingGlobalAutoStrokeWidth,
                headSize: 100,
                taper: 80,
                dashWidth: n ? 100 : 0,
                dashSize: n,
                dashGap: n,
                dashSpeed: i,
                onlyDashes: s
            }
        }).then(function(e) {
            userHints.showSorted("afterCreatingArrow")
        }).catch(function(e) {
            simpleAlert("Arrow can't be created", e.message)
        })) : simpleAlert("Please update After Effects", "To use Arrows After Effects needs to be updated to version 17.1.1")
    }, S.fitMapcompView = function(t, e) {
        var r;
        mapcompHelpers.isMapcompWrapper(t) ? (r = mapcompHelpers.getFirstInstanceRefLinkMapcompOrSelf(t, S.mapcompWrappers), hostInterfaceAE.fitViewAtTime(r, e, {
            smoothen: preferences.smoothenView
        }).then(function(e) {
            promiseSerial(mapcompHelpers.getAllRelatedLinkedMapcomps(t, S.mapcompWrappers).map(function(e) {
                return function() {
                    return e != t ? hostInterfaceAE.previewAtTime(e) : Promise.resolve(e)
                }
            })).catch(glLogger.error)
        }).catch(glLogger.error), t.comp.id === S.selectedMapcompWrapper.comp.id && mapcompNavControllerScope().updateUiMapFromSelectedMapcomp()) : simpleAlert("Cant fit Mapcomp View", "No Mapcomp selected.")
    }, S.animateViewAlongFeature = function(e, t) {
        var r = mapcompHelpers.getFirstInstanceRefLinkMapcompOrSelf(e, S.mapcompWrappers);
        hostInterfaceAE.animateViewAlongFeature(r, t, {
            duration: preferences.featureAnimationDuration,
            smoothen: preferences.smoothenView,
            easeIn: preferences.smoothenViewEaseIn,
            easeOut: preferences.smoothenViewEaseOut
        }).then(function() {
            e.comp.id === S.selectedMapcompWrapper.comp.id && mapcompNavControllerScope().updateUiMapFromSelectedMapcomp(), userHints.show("afterAnimateView")
        }).catch(simpleAlert)
    }, S.animateViewBetweenFeatures = function(e, t) {
        var r = mapcompHelpers.getFirstInstanceRefLinkMapcompOrSelf(e, S.mapcompWrappers);
        hostInterfaceAE.animateViewBetweenFeatures(r, t, {
            duration: preferences.featureAnimationDuration,
            smoothen: preferences.smoothenView,
            easeIn: preferences.smoothenViewEaseIn,
            easeOut: preferences.smoothenViewEaseOut
        }).then(function() {
            e.comp.id === S.selectedMapcompWrapper.comp.id && mapcompNavControllerScope().updateUiMapFromSelectedMapcomp(), userHints.show("afterAnimateViewBetween")
        }).catch(simpleAlert)
    }, S.animateViewToFeature = function(e, t) {
        var r = mapcompHelpers.getFirstInstanceRefLinkMapcompOrSelf(e, S.mapcompWrappers);
        hostInterfaceAE.animateViewToFeature(r, t, {
            duration: preferences.featureAnimationDuration,
            smoothen: preferences.smoothenView,
            easeIn: preferences.smoothenViewEaseIn,
            easeOut: preferences.smoothenViewEaseOut
        }).then(function() {
            e.comp.id === S.selectedMapcompWrapper.comp.id && mapcompNavControllerScope().updateUiMapFromSelectedMapcomp(), userHints.show("afterAnimateViewTo")
        }).catch(simpleAlert)
    }, S.snapSelectedLayersToMap = function(e) {
        hostInterfaceAE.snapSelectedLayersToMap(e, void 0, void 0, {
            allowActiveComp: !0,
            allowUnsnap: !0
        }).then(function() {
            userHints.show("afterToolbarPin")
        }).catch(function(e) {
            simpleAlert("Layers can't be pinned to Map", e.message)
        })
    };

    function u() {
        return new Promise(function(t, e) {
            var r;
            new Promise(function(t, e) {
                hostInterfaceAE.run("getActiveComp").then(function(e) {
                    t(mapcompHelpers.mapcompWrapperFactory(void 0, e, {
                        mapcompLabels: !1,
                        imagery: !1
                    }, getControllerStyleInterface()))
                }).catch(function(e) {
                    t(mapcompHelpers.mapcompWrapperFactory(void 0, {}, {
                        mapcompLabels: !1,
                        imagery: !1
                    }, getControllerStyleInterface()))
                })
            }).then(function(e) {
                return e.comp.name = gl.controllerMapcompDefaultName, hostInterfaceAE.createMapcomp(e)
            }).then(function(e) {
                return r = e, S.updateMapcompWrappers(r.comp.id)
            }).then(function(e) {
                t(r)
            }).catch(e)
        })
    }
    var m;
    S.createControllerMapcomp = function() {
        u().catch(simpleAlert)
    }, S.updateLinkedMaster = function(e, t, r) {
        cancelBubble(r), mapcompHelpers.updateLinkMaster(e, t, S.mapcompWrappers, hostInterfaceAE.updateMapPivot)
    }, S.cancelBubble = cancelBubble, S.lockMapcompClicked = function(e, t) {
        cancelBubble(t), hostInterfaceAE.updateMapPivot(e)
    }, S.getDrawingMapcompOrLinkedMaster = function(e) {
        return preferences.drawingGlobalUseLinkedMaster ? mapcompHelpers.getlinkedMaster("draw", e, S.mapcompWrappers) : e
    }, S.drawFeaturesToSelectedOrNewMapcomp = function(t, r, a, o) {
        var n;
        S.isMapcompWrapperSelected() ? S.drawFeatures(S.getDrawingMapcompOrLinkedMaster(S.selectedMapcompWrapper), t, r, a, o) : u().then(function(e) {
            return n = e, hostInterfaceAE.fitViewAtTime(n, t, {
                smoothen: preferences.smoothenView
            })
        }).then(function(e) {
            S.drawFeatures(n, t, r, a, o)
        }).catch(simpleAlert)
    }, S.drawFeatures = function(e, t, r, a, o) {
        S.setWindowLayoutStateBusy("drawing Features...");
        var n = [r],
            i = {
                drawInsideMapcomp: preferences.drawingGlobalDrawInsideMapcomp,
                autoStrokeWidth: preferences.drawingGlobalAutoStrokeWidth,
                simplify: preferences.drawingGlobalSimplify,
                simplyfyByZoomRange: preferences.drawingGlobalSimplifyByZoomRange,
                useTopoSimplificationIfPossible: preferences.useTopoSimplificationIfPossible,
                simplificationZoomOffset: preferences.simplificationZoomOffset,
                individualLayers: preferences.drawingGlobalIndividualLayers,
                autoChangeRenderer: preferences.drawingGlobalAutoChangeRenderer,
                addTrimPaths: !!a,
                duration: preferences.featureAnimationDuration,
                dateBorderCopy: preferences.drawingGlobalDateBorderCopy,
                dashThreshold: preferences.drawingDashThreshold,
                absoluteZScale: !1,
                castsShadows: preferences.drawingMaterialOptionCastsShadows,
                acceptsShadows: preferences.drawingMaterialOptionAcceptsShadows,
                offsetTime: o,
                lockLayerTransforms: preferences.drawingGlobalLockLayerTransforms
            };
        hostInterfaceAE.drawFeatures(e, t, n, i, function(r) {
            var a = turf.explode(r).features.length,
                o = r.features.length;
            return o > gl.maxFeaturesToDrawWithoutConfirmation || a > gl.maxVerticiesToDrawWithoutConfirmation ? new Promise(function(e, t) {
                confirm("Whooops", "You're trying to draw " + String(o) + " Feature" + (1 < o ? "s" : "") + " with " + String(a) + " verticies. This may take a while and will slow down After Effects quite a lot." + (preferences.drawingGlobalSimplify ? "" : "You can switch on geometry simplification to reduce the number of verticies.") + " Do you want to procceed?").then(function() {
                    e(r)
                }).catch(t)
            }) : Promise.resolve(r)
        }, function(e) {
            S.setWindowLayoutStateBusy(e.title || e.description, e.title && e.description || void 0, e.percentage || 100, void 0, e.cancel, e.cancelBtnText)
        }).then(function(e) {
            S.resetToLastWindowLayoutState(), o ? userHints.show("afterDrawingOffsetTime") : userHints.show("afterDrawing")
        }).catch(function(e) {
            S.resetToLastWindowLayoutState(), simpleAlert("Features can't be drawn", e.message)
        })
    }, S.applyDrawingOptionToSelectedLayers = function(t, r) {
        function e() {
            r = r || S.windowLayoutState.name, S.setWindowLayoutStateBusy("drawing Features...");
            var e = {
                drawInsideMapcomp: preferences.drawingGlobalDrawInsideMapcomp,
                autoStrokeWidth: preferences.drawingGlobalAutoStrokeWidth,
                simplify: preferences.drawingGlobalSimplify,
                individualLayers: preferences.drawingGlobalIndividualLayers,
                autoChangeRenderer: preferences.drawingGlobalAutoChangeRenderer
            };
            hostInterfaceAE.applyDrawingOptionToSelectedLayers(t, e).then(function() {
                S.setWindowLayoutState(r)
            }).catch(function(e) {
                S.setWindowLayoutState(r), simpleAlert("Style can't be applied", e.message)
            })
        }
        drawingOptionHelpers.isDrawingOptionsDataTransformingNotRandomly(t) ? confirm("Data-driven Style", "Data-driven Shape Layer Styles can't be applied to allready drawn Shape Layers since those layers don't have any property to drive the styling. You'll need to select the Features in the browser and draw them again.", "Cancel", "Try Anyway").then(function() {
            e()
        }).catch(glLogger.log) : e()
    }, S.snapSelectedLayersBrowserSelection = function(e, t) {
        var r = browserControllerScope().getSelectedFeatures()[0];
        hostInterfaceAE.snapSelectedLayersToFeature(e, r, t, {
            duration: preferences.featureAnimationDuration,
            rotateAlongPathSmoothing: preferences.rotateAlongPathSmoothing,
            allowActiveComp: !0
        }).then(function() {
            userHints.show("afterPinningLayer")
        }).catch(function(e) {
            simpleAlert("Layers can't be pinned to Feature", e.message)
        })
    }, S.changeFeatureAnimationDurationModalAnd = function(t, r) {
        preferences.promptFeatureAnimationDurationBeforeAction ? modalsControllerScope().editSliderValue(preferences.featureAnimationDuration, .1, 30, .1, 10800, .1, "Animation Duration", "How long should the Animation take?", "Create Animation").then(function(e) {
            preferences.featureAnimationDuration = e, t && t.apply(t, r)
        }).catch(simpleAlert) : t && t.apply(t, r)
    }, S.drawingOptions = [], S.drawingOptionsThumbBorderValues = {}, S.setSelectedDrawingOption = function(e, t) {
        t && isCtrlOrMetaKeypressed(t) && cancelBubble(t), S.selectedDrawingOption = e || defaultDrawingOptions[0]
    }, S.setDrawingOptions = function(e) {
        S.safeApply(function() {
            S.drawingOptions = drawingOptionHelpers.normalizeDrawingOptionsData(e), S.drawingOptionsThumbBorderValues = drawingOptionHelpers.getBorderValues(e), S.updateTooltips(!0)
        }), S.setSelectedDrawingOption(S.selectedDrawingOption && e && (getItemById(e, S.selectedDrawingOption.id) || e[0]))
    }, S.setDrawingOptions(defaultDrawingOptions), S.drawingOptionsDropClicked = function() {
        S.updateDrawingOptionsFromProject().then(function() {
            var e = $("#drawingOptionsFilterInput");
            e.focus(), e.select()
        })
    }, S.drawingOptionsfilterStr = "", S.updateDrawingOptionsFromProject = function() {
        return new Promise(function(r) {
            Promise.all([hostInterfaceAE.loadProjectData(gl.projectDataDrawingOptionsName)]).then(function(e) {
                var t = e[0];
                S.setDrawingOptions(t), r(t)
            }).catch(function(e) {
                r(S.drawingOptions)
            })
        })
    }, S.updateSelectedLabelTemplate = function() {
        var e;
        S.labelMapcompBlacklistFilter(S.selectedLabelTemplate) || ((e = S.labelTemplates.filter(S.labelMapcompBlacklistFilter)).length ? S.setSelectedLabelTemplate(e[0]) : S.setSelectedLabelTemplate())
    }, S.updateSelectedDrawingOption = function() {
        var e;
        S.drawingOptionsMapcompBlacklistFilter(S.selectedDrawingOption) || ((e = S.drawingOptions.filter(S.drawingOptionsMapcompBlacklistFilter)).length ? S.setSelectedDrawingOption(e[0]) : S.setSelectedDrawingOption(S.drawingOptions[0]))
    }, S.labelMapcompBlacklistFilter = function(e) {
        if (S.isMapcompWrapperSelected()) {
            var t = getItemById(S.labelAndDrawingOptionsMapcompBlacklists, S.selectedMapcompWrapper.comp.id, "mapcompId");
            return !t || !t.labelIdBlacklist || !(-1 < t.labelIdBlacklist.indexOf(e.id))
        }
        return !0
    }, S.drawingOptionsMapcompBlacklistFilter = function(e) {
        if (S.isMapcompWrapperSelected()) {
            var t = getItemById(S.labelAndDrawingOptionsMapcompBlacklists, S.selectedMapcompWrapper.comp.id, "mapcompId");
            return !t || !t.drawingOptionsIdBlacklist || !(-1 < t.drawingOptionsIdBlacklist.indexOf(e.id))
        }
        return !0
    }, S.labelAndDrawingOptionsMapcompBlacklists = [], S.updateAndEditLabelAndDrawingOptionsMapcompBlacklists = function(t) {
        S.mapcompWrappers.length ? S.updateLabelAndDrawingOptionsMapcompBlacklistsFromProject().then(function(e) {
            S.editLabelAndDrawingOptionsMapcompBlacklists(e, t).then(function(e) {
                S.labelAndDrawingOptionsMapcompBlacklists = e || [], S.saveLabelAndDrawingOptionsMapcompBlacklistsToProject(), S.safeApply(function() {
                    S.updateSelectedLabelTemplate(), S.updateSelectedDrawingOption()
                })
            }).catch(simpleAlert)
        }) : simpleAlert("No Mapcomps", "You should have at least one Mapcomp in your project to filter by Mapcomps.")
    }, S.updateLabelAndDrawingOptionsMapcompBlacklistsFromProject = function() {
        return new Promise(function(t) {
            hostInterfaceAE.loadProjectData(gl.projectDataLabelAndDrawingOptionsMapcompBlacklistsName).then(function(e) {
                S.labelAndDrawingOptionsMapcompBlacklists = e || [], S.updateSelectedDrawingOption(), S.updateSelectedLabelTemplate(), t(S.labelAndDrawingOptionsMapcompBlacklists)
            }).catch(function(e) {
                t(S.labelAndDrawingOptionsMapcompBlacklists)
            })
        })
    }, S.saveLabelAndDrawingOptionsMapcompBlacklistsToProject = function() {
        hostInterfaceAE.saveProjectData(gl.projectDataLabelAndDrawingOptionsMapcompBlacklistsName, S.labelAndDrawingOptionsMapcompBlacklists).catch(glLogger.error)
    }, S.labelAndDrawingOptionsMapcompBlacklistsSelectAll = function(e, t) {
        e.forEach(function(e) {
            e.availableAry.forEach(function(e) {
                e.available = !!t
            })
        })
    }, S.labelAndDrawingOptionsMapcompBlacklistsSelectCol = function(e, r) {
        var a = void 0;
        e.forEach(function(e) {
            e.availableAry.forEach(function(e, t) {
                t === r && (void 0 === a && (a = !e.available), e.available = !!a)
            })
        })
    }, S.labelAndDrawingOptionsMapcompBlacklistsSelectRow = function(e, r) {
        var a = void 0;
        e.forEach(function(e, t) {
            t === r && e.availableAry.forEach(function(e) {
                void 0 === a && (a = !e.available), e.available = !!a
            })
        })
    }, S.editLabelAndDrawingOptionsMapcompBlacklists = function(o, e) {
        return S.safeApply(function() {
            S.labelAndDrawingOptionsMapcompBlacklistsTitle = "Filter by Mapcomp", S.labelAndDrawingOptionsMapcompBlacklistsText = "You can make certain " + ("label" == e ? "Label Templates" : "drawingOption" == e ? "Shape Layer Styles" : "Label Templates and Shape Layer Styles") + " only available for certain Mapcomps.", S.labelAndDrawingOptionsMapcompBlacklistsShowLabel = "label" == e || "both" == e, S.labelAndDrawingOptionsMapcompBlacklistsShowDrawingOptions = "drawingOption" == e || "both" == e, S.labelAndDrawingOptionsMapcompBlacklistsMatrix = baseControllerScope().labelTemplates.map(function(a) {
                return {
                    templateId: a.comp.id,
                    templateName: a.comp.name,
                    availableAry: baseControllerScope().mapcompWrappers.map(function(e) {
                        var t = getItemById(o, e.comp.id, "mapcompId"),
                            r = !t || !t.labelIdBlacklist || -1 === t.labelIdBlacklist.indexOf(a.comp.id);
                        return {
                            mapcompId: e.comp.id,
                            mapcompName: e.comp.name,
                            available: r
                        }
                    })
                }
            }), S.labelAndDrawingOptionsMapcompBlacklistsMatrix2 = baseControllerScope().drawingOptions.map(function(a) {
                return {
                    templateId: a.id,
                    templateName: a.name,
                    availableAry: baseControllerScope().mapcompWrappers.map(function(e) {
                        var t = getItemById(o, e.comp.id, "mapcompId"),
                            r = !t || !t.drawingOptionsIdBlacklist || -1 === t.drawingOptionsIdBlacklist.indexOf(a.id);
                        return {
                            mapcompId: e.comp.id,
                            mapcompName: e.comp.name,
                            available: r
                        }
                    })
                }
            })
        }), S.setWindowLayoutState("labelAndDrawingOptionsMapcompBlacklists"), new Promise(function(e, t) {
            S.applyEditLabelAndDrawingOptionsMapcompBlacklists = function() {
                var a = [];
                S.labelAndDrawingOptionsMapcompBlacklistsMatrix.forEach(function(r) {
                    r.availableAry.filter(function(e) {
                        return !e.available
                    }).forEach(function(e) {
                        var t = getItemById(a, e.mapcompId, "mapcompId");
                        t ? t.labelIdBlacklist ? t.labelIdBlacklist.push(r.templateId) : t.labelIdBlacklist = [r.templateId] : a.push({
                            mapcompId: e.mapcompId,
                            labelIdBlacklist: [r.templateId]
                        })
                    })
                }), S.labelAndDrawingOptionsMapcompBlacklistsMatrix2.forEach(function(r) {
                    r.availableAry.filter(function(e) {
                        return !e.available
                    }).forEach(function(e) {
                        var t = getItemById(a, e.mapcompId, "mapcompId");
                        t ? t.drawingOptionsIdBlacklist ? t.drawingOptionsIdBlacklist.push(r.templateId) : t.drawingOptionsIdBlacklist = [r.templateId] : a.push({
                            mapcompId: e.mapcompId,
                            drawingOptionsIdBlacklist: [r.templateId]
                        })
                    })
                }), S.resetToLastWindowLayoutState(), e(a)
            }, S.resetEditLabelAndDrawingOptionsMapcompBlacklists = function() {
                S.resetToLastWindowLayoutState(), e([])
            }, S.cancelEditLabelAndDrawingOptionsMapcompBlacklists = function() {
                S.resetToLastWindowLayoutState(), t(new Error(gl.userCanceledTaskErrorMessage))
            }
        })
    }, S.editDrawingOptions = function(e) {
        S.setWindowLayoutState("editdrawingoptions"), drawingOptionsControllerScope().editDrawingOptions(S.drawingOptions, S.selectedDrawingOption.id, e).then(function(e) {
            S.setDrawingOptions(e), S.setSelectedDrawingOption(getItemById(e, drawingOptionsControllerScope().selectedDrawingOptionToEdit.id) || e[0]), S.resetToLastWindowLayoutState(), hostInterfaceAE.saveProjectData(gl.projectDataDrawingOptionsName, e).catch(glLogger.error)
        }).catch(function(e) {
            glLogger.log("editDrawingOptions", e), S.resetToLastWindowLayoutState()
        })
    }, S.getTransformedDrawingOptionOfFeatureOrSelected = function(e) {
        return e && drawingOptionHelpers.transformToFeature(e, drawingOptionHelpers.getDrawingOptionOfFeature(e) || S.selectedDrawingOption, !0) || S.selectedDrawingOption
    }, S.hasFeatureDrawingOption = function(e) {
        return !(!e || !drawingOptionHelpers.getDrawingOptionOfFeature(e))
    }, S.hasFeatureLatLon = function(e) {
        return e && e.properties && void 0 !== e.properties.lon && void 0 !== e.properties.lat
    }, S.isHttpLink = isHttpLink, S.editFeaturePropertiesFeature, S.editFeaturePropertiesNamingPropNames = [], S.editFeaturePropertiesVerticiesNr = 0, S.editFeaturePropertiesTrimPercentages = [0, 100], S.editFeaturePropertiesLabelMarker = null, S.editFeaturePropertiesUpdateLabelMarker = function(t) {
        geojsonHelpers.injectLatLonToFeature(t), S.hasFeatureLatLon(t) && (mainUiMapHelpers.removeMarker(S.editFeaturePropertiesLabelMarker), S.editFeaturePropertiesLabelMarker = mainUiMapHelpers.addDraggableMarker({
            icon: "label",
            lngLat: {
                lng: t.properties.lon,
                lat: t.properties.lat
            },
            callback: function(e) {
                S.safeApply(function() {
                    t.properties.lon = normalizeLon(e.lng), t.properties.lat = e.lat
                })
            }
        }))
    }, S.editFeaturePropertiesCenterLabelPoint = function() {
        var e = geojsonHelpers.injectLatLonToFeature(S.editFeaturePropertiesTrimmedFeature || S.editFeaturePropertiesFeature, !0);
        S.editFeaturePropertiesFeature.properties.lat = e.properties.lat, S.editFeaturePropertiesFeature.properties.lon = e.properties.lon, S.editFeaturePropertiesUpdateLabelMarker(S.editFeaturePropertiesFeature)
    }, S.editFeaturePropertiesUpdateCollectiveProps = function(e) {
        S.editFeaturePropertiesCollectiveFeatureProperties = void 0;

        function o(e, t, r) {
            var a, o, n = [];
            return e instanceof Array ? (a = 1 / 0, o = -1 / 0, n = [], e.forEach(function(e) {
                var t = parseFloat("string" == typeof e ? e.replace(",", ".") : e);
                a = Math.min(a, t), o = Math.max(o, t), n.push(t)
            })) : (a = o = parseFloat("string" == typeof e ? e.replace(",", ".") : e), n = [a]), null == t ? isNaN(a) || isNaN(o) || (t = {
                propName: r,
                type: "number",
                values: n,
                min: a,
                max: o
            }) : isNaN(a) || isNaN(o) || "number" != t.type || (t.min = Math.min(t.min, a), t.max = Math.max(t.max, o), t.values = t.values.concat(n)), t
        }
        geojsonHelpers.isFeaturecollection(e) ? S.editFeaturePropertiesNamingPropNames = geojsonHelpers.normalizeAndGetFeatures(e).reduce(function(e, t) {
            for (var r in t.properties) {
                var a;
                t.properties.hasOwnProperty(r) && (-1 == e.indexOf(r) && e.push(r), (a = o(t.properties[r], S.editFeaturePropertiesCollectiveFeatureProperties && S.editFeaturePropertiesCollectiveFeatureProperties[r], r)) && (S.editFeaturePropertiesCollectiveFeatureProperties || (S.editFeaturePropertiesCollectiveFeatureProperties = {}), S.editFeaturePropertiesCollectiveFeatureProperties[r] = a))
            }
            return e
        }, []) : S.editFeaturePropertiesNamingPropNames = [], mainUiMapHelpers.showFeatures([S.editFeaturePropertiesFeature], preferences.showBboxOnPreviewMap)
    }, S.editFeatureProperties = function(o, e) {
        S.editFeaturePropertiesVerticiesNr = geojsonHelpers.getVerticiesNr(o), S.editFeaturePropertiesTrimPercentages = [0, 100];

        function n(e) {
            return Math.round(e / 100 * S.editFeaturePropertiesVerticiesNr)
        }

        function r(e, t) {
            return (e + (t || 0)) / S.editFeaturePropertiesVerticiesNr * 100
        }
        var a;
        return S.editFeaturePropertiesTrimmedFeature = null, S.previewTrimmedFeature = function(e, t) {
            (e || t) && (S.editFeaturePropertiesTrimPercentages = [r(n(S.editFeaturePropertiesTrimPercentages[0]), e), r(n(S.editFeaturePropertiesTrimPercentages[1]), t)]), a && clearTimeout(a), a = setTimeout(function() {
                S.safeApply(function() {
                    S.editFeaturePropertiesTrimmedFeature = geojsonHelpers.trimLinestring(S.editFeaturePropertiesFeature, [n(S.editFeaturePropertiesTrimPercentages[0]), n(S.editFeaturePropertiesTrimPercentages[1])]), mainUiMapHelpers.showFeatures([S.editFeaturePropertiesTrimmedFeature], preferences.showBboxOnPreviewMap), S.editFeaturePropertiesFeature.properties && S.editFeaturePropertiesTrimmedFeature.properties && (S.editFeaturePropertiesFeature.properties.lat = S.editFeaturePropertiesTrimmedFeature.properties.lat, S.editFeaturePropertiesFeature.properties.lon = S.editFeaturePropertiesTrimmedFeature.properties.lon, S.editFeaturePropertiesUpdateLabelMarker(S.editFeaturePropertiesFeature))
                })
            }, 100)
        }, geojsonHelpers.isFeatureCoordinatesTimed(o) ? (S.showGEOlayersUseCoordTimesCheckbox = !0, null == o.properties.GEOlayersUseCoordTimes && (o.properties.GEOlayersUseCoordTimes = !0)) : S.showGEOlayersUseCoordTimesCheckbox = !1, S.editFeaturePropertiesFeature = JSON.parse(angular.toJson(o)), S.editFeaturePropertiesFeature.editFeaturePropertiesFeatureName = geojsonHelpers.getFeatureName(o, S.selectedMapcompWrapper.data ? S.selectedMapcompWrapper.data.language : void 0), S.editFeaturePropertiesUpdateCollectiveProps(o), mainUiMapHelpers.fitToFeatures([S.editFeaturePropertiesFeature]), S.editFeaturePropertiesUpdateLabelMarker(S.editFeaturePropertiesFeature), S.setWindowLayoutState("editfeatureproperties"), new Promise(function(a, e) {
            S.applyEditFeatureProperties = function() {
                var e, t, r;
                mainUiMapHelpers.removeMarker(S.editFeaturePropertiesLabelMarker), S.editFeaturePropertiesFeature.editFeaturePropertiesFeatureName != geojsonHelpers.getFeatureName(o) && (S.editFeaturePropertiesFeature.properties.GEOlayersRenamed = S.editFeaturePropertiesFeature.editFeaturePropertiesFeatureName), delete S.editFeaturePropertiesFeature.editFeaturePropertiesFeatureName, S.editFeaturePropertiesFeature.properties && S.editFeaturePropertiesFeature.properties.GEOlayersSortFeatures && geojsonHelpers.isFeaturecollection(S.editFeaturePropertiesFeature) && geojsonHelpers.sortByName(S.editFeaturePropertiesFeature.features), S.resetToLastWindowLayoutState(), 0 != S.editFeaturePropertiesTrimPercentages[0] || 100 != S.editFeaturePropertiesTrimPercentages[1] ? (e = S.editFeaturePropertiesFeature.properties && S.editFeaturePropertiesFeature.properties.lat, t = S.editFeaturePropertiesFeature.properties && S.editFeaturePropertiesFeature.properties.lon, (r = geojsonHelpers.trimLinestring(S.editFeaturePropertiesFeature, [n(S.editFeaturePropertiesTrimPercentages[0]), n(S.editFeaturePropertiesTrimPercentages[1])])).properties = r.properties || {}, r.properties.lat = e, r.properties.lon = t, a(r)) : a(S.editFeaturePropertiesFeature)
            }, S.cancelEditFeatureProperties = function() {
                mainUiMapHelpers.removeMarker(S.editFeaturePropertiesLabelMarker), S.resetToLastWindowLayoutState(), e(new Error(gl.userCanceledTaskErrorMessage))
            }
        })
    }, S.createDataTransformingDrawingOptionFromCollectiveFeatureProperty = function(n) {
        modalsControllerScope().actionoptions("Create Data-driven Style", "You're about to create a Shape Layer Style that changes its look according to the properties of the Feature you draw. Please select what you want to style by the data:", drawingOptionHelpers.availableDataTransformers.map(function(o) {
            return {
                name: o.name,
                do: function() {
                    var e, t, r = drawingOptionHelpers.dataTransformingDrawingOptionFactory(o.stylePropName, n.propName, String(n.min), String(n.max)),
                        a = r.dataTransformers[o.stylePropName];
                    a && "color" == a.type && 2 === a.stops.length && n.values instanceof Array && 2 < n.values.length && (e = medianFromAry(n.values), ((t = transformLinear(e, n.min, n.max, 0, 100)) < 20 && 0 < t || 80 < t && t < 100) && a.stops.splice(1, 0, {
                        inV: e,
                        outV: drawingOptionHelpers.transformColor(.5, 0, 1, a.stops[0].outV, a.stops[1].outV)
                    })), S.editDrawingOptions(r)
                },
                class: "btn-outline-primary"
            }
        }))
    }, S.addFeaturePropertiesFromCsv = function(o, e) {
        var a;
        fileImport.require("csvdata", !1, e).then(function(e) {
            a = e;
            var r = geojsonHelpers.getSuitableMatchPropNames(o, a);
            return 0 === r.length ? new Promise(function(e, t) {
                var r, a = geojsonHelpers.getUniqueCommonPropertyNames(o);
                r = 1 == a.length ? "There is no column with unique values in your csv matching any property name of the Features inside this collection. Please edit your csv file to have at least one column called exactly like one property of the features. This property should be unique for each feature and will be used to find the referencing data in the csv file. According to your Features you could use this property: " + a[0] + "." : 1 < a.length ? "There is no column with unique values in your csv matching any property name of the Features inside this collection. Please edit your csv file to have at least one column called exactly like one property of the features. This property should be unique for each feature and will be used to find the referencing data in the csv file. According to your Features you could use one of the following: " + a.join(", ") + "." : "The features inside your collection have no property with unique values that can be used to match the corresponding csv row.", confirm("No Match Property", r + " Do you want to change your csv file and try again or merge the data according to to the feature order in the collection?", "Don't merge", "Merge by Feature order").then(function() {
                    e(null)
                }).catch(t)
            }) : 1 === r.length ? new Promise(function(e, t) {
                confirm("Match Property", "The column '" + r[0] + "' can be used to find matching features from the collection. Do you want to continue?", "No", "Yes").then(function() {
                    e(r[0])
                }).catch(t)
            }) : new Promise(function(t, e) {
                modalsControllerScope().actionoptions("Select Match Property", "To merge your csv data into the feature collection you'll need to select a property which will be used to find the referencing feature in the feature collection.", r.sort(function(e, t) {
                    return t.indexOf("GEOlayersMatchProperty") - e.indexOf("GEOlayersMatchProperty")
                }).splice(0, 10).map(function(e) {
                    return {
                        name: "GEOlayersMatchProperty" === e ? "Use Match Property" : e,
                        do: function() {
                            t(e)
                        },
                        class: "GEOlayersMatchProperty" === e ? "btn-outline-primary" : void 0
                    }
                }), function() {
                    e(new Error(gl.userCanceledTaskErrorMessage))
                })
            })
        }).then(function(e) {
            var t = geojsonHelpers.mergeCsvData(o, a, e);
            if (S.editFeaturePropertiesUpdateCollectiveProps(o), !t.found.length && !t.notFound.length) return Promise.reject(new Error("Something went wrong here. Maybe your csv file has no headers in the first row?"));
            t.notFound.length ? simpleAlert("Some Data Merged", t.found.length + " Features have gotten fresh data from your csv file. For the following no data has been found in the csv file: " + t.notFound.splice(0, 100).map(function(e) {
                return geojsonHelpers.getFeatureName(e)
            }).join(", ")) : simpleAlert("Data Merged", "All " + t.found.length + " Features have gotten fresh data from your csv file.")
        }).catch(simpleAlert)
    }, S.exportPropertiesCsv = function(e, t) {
        var r = geojsonHelpers.getPropertyCsvRows(e);
        S.editFeaturePropertiesUpdateCollectiveProps(e), fileExport.do(r, geojsonHelpers.getFeatureName(e) + " Properties", t ? "tsvdata" : "csvdata").then(function(e) {
            simpleAlert("Properties exported", "All Features inside this collection have gotten a new Property to reference data in the csv file you just created. If you want to import properties from the csv again later you'll need to hit apply in the Feature Properties panel to keep these changes. Find your csv file here: " + e)
        }).catch(glLogger.error)
    }, S.exportMapcompLabelNameSubstitutions = function(e) {
        fileExport.do(e, "Label Name Dictionary", "valueMap").catch(simpleAlert)
    }, S.importPropertiesFromFileSequence = function(a) {
        S.setWindowLayoutStateBusy("Importing File Sequence...", "This can take some time"), fileImport.getFileObjs(["geojson"], !0).then(function(r) {
            return r.sort(function(e, t) {
                return e.name.localeCompare(t.name)
            }), new Promise(function(t, e) {
                modalsControllerScope().matchProperty(a).then(function(e) {
                    return baseControllerScope().mergePropertiesFromFileSequence(a, r, e, function(e) {
                        S.setWindowLayoutStateBusy("Importing File Sequence...", e.description || "", e.percentage)
                    })
                }).then(function(e) {
                    t(e)
                }).catch(e)
            })
        }).then(function(e) {
            S.editFeaturePropertiesUpdateCollectiveProps(e), S.resetWindowLayoutStateBusy()
        }).catch(function(e) {
            S.resetWindowLayoutStateBusy(), simpleAlert(e)
        })
    }, S.mergePropertiesFromFileSequence = function(a, o, n, t) {
        return new Promise(function(r, e) {
            o.sort(function(e, t) {
                return e.name.localeCompare(t.name)
            }), promiseSerial(o.map(function(r, e) {
                return function() {
                    return isFunction(t) && t({
                        percentage: e + 1 / o.length * 100,
                        description: String(e + 1) + "/" + o.length + " Files imported"
                    }), new Promise(function(t, e) {
                        fileImport.requireDataTypeFromFiles([r], ["geojson"]).then(function(e) {
                            a = a ? geojsonHelpers.sequenceFeatureProps([a, e], n) : e, t(a)
                        }).catch(e)
                    })
                }
            })).then(function(e) {
                var t = e[e.length - 1];
                t.properties = {
                    files_sequence: o.map(function(e) {
                        return e.name
                    })
                }, r(t)
            }).catch(e)
        })
    }, S.showEditFeaturePropertiesKeyValPair = function(e) {
        return 0 != e.indexOf("GEOlayers") && "coordTimes" != e && "GEOlayersCoordPercentages" != e
    }, S.showEditFeaturePropertiesVal = function(e) {
        return e instanceof Array ? e.length < preferences.maxArrayLenghtToDisplayInFeatureProperties : !(e instanceof Object)
    }, S.applyNamingProp = function(e, t) {
        geojsonHelpers.applyNamingProp(e, t)
    }, S.applyTimingProp = function(e, t) {
        geojsonHelpers.applyTimingProp(e, t)
    }, S.drawingOptionHelpers = drawingOptionHelpers, S.getColorsFromActiveComp = function() {
        return hostInterfaceAE.getCompColors(void 0, void 0)
    }, S.sampleProjects = [], S.applySampleProjects = function(e) {
        S.safeApply(function() {
            S.sampleProjects = e
        })
    }, S.updateSampleProjects = function(e) {
        S.applySampleProjects(e.filter(function(e) {
            return 0 <= compareVersionStr(gl.manifestVersion, e.GEOlayersVersion)
        }))
    }, S.sampleProjectsViewLimit = 10, S.increaseSampleProjectsViewLimit = function(e) {
        S.sampleProjectsViewLimit += e || 10
    }, S.attributionInfo = function(e) {
        modalsControllerScope().attributionInfo(e)
    }, S.subsInit = function() {
        subscription.init().catch(glLogger.log)
    }, S.setSubscriptionData = function(e) {
        e ? (e.maptilerApiKey && (licensingOptions.advancedData = !0), licensingOptions.gl3SearchKey = e.gl3SearchKey, licensingOptions.maptilerApiKey = e.maptilerApiKey, licensingOptions.styleSourceVars = e.styleSourceVars, licensingOptions.isTrial = !!e.isTrial, onlineRoutingApis.openRouteServiceApi.apiKey = e.openrouteserviceApiKey, bingmapsHelper.setDefaultApiKey(e.bingmapsApiKey), S.updateSampleProjects(e.sampleProjects), S.notifySubscriptionUserMessage(e.userMessage), licensingOptions.links = e.links, licensingOptions.attributionInfo = e.attributionInfo, licensingOptions.subscriptionTrialDaysLeft = e.daysLeft, licensingOptions.subscriptionPayloadType = e.type || null) : (licensingOptions.advancedData = !1, licensingOptions.maptilerApiKey = void 0, licensingOptions.styleSourceVars = {}, gl.styleInterfaceThumbnailCache = {}, licensingOptions.subscriptionTrialDaysLeft = null, licensingOptions.subscriptionPayloadType = null, mainUiMapHelpers.resetStyle());
        licensingOptions.advancedData = !0;
    }, S.jsxFiles = [], S.updateJsxFiles = function() {
        var e, t, r = preferences.jsxFilePaths;
        !preferences.includeJsxFilesInProjectDir || (t = (e = hostInterfaceAE.getCurrentProjectPath()) && path.dirname(e) || null) && (r = [t].concat(r));
        var a = [];
        r.forEach(function(e) {
            e && e.length && getFilesInDirectory(e, /\.(jsx|jsxbin)$/i, !0).forEach(function(e) {
                "autorun" != path.basename(e, ".jsx") && a.push({
                    file: e,
                    name: replaceAll(path.basename(e, ".jsx"), "_", " ")
                })
            })
        }), S.safeApply(function() {
            S.jsxFiles = a
        }), setTimeout(function() {
            var e = $("#jsxFilesFilterInput");
            e.focus(), e.select()
        }, 100)
    }, S.runAutorunJsxFile = function(e) {
        var t = getFilesInDirectory(path.dirname(e), /\autorun.jsx$/, !0)[0];
        t && S.getDescriptionFromScriptFile(t).then(function(e) {
            confirm("Autorun Script", "This project has an autorun.jsx file in the directory. Here is its description:\n'" + e + "'\nDo you want to run it?", "No", "Run Script").then(function() {
                hostInterfaceAE.evalFile(t)
            }).catch(glLogger.log)
        }).catch(function(e) {
            confirm("Autorun Script", "This project has an autorun.jsx file in the directory. Do you want to run it?", "No", "Run Script").then(function() {
                hostInterfaceAE.evalFile(t)
            }).catch(glLogger.log)
        })
    }, S.getDescriptionFromScriptFile = function(e) {
        return fileImport.require("description", !1, e)
    }, S.runJsxFile = function(e) {
        hostInterfaceAE.evalFile(e.file)
    }, S.jsxFileClicked = function(t, e) {
        isCtrlOrMetaKeypressed(e) ? (cancelBubble(e), hostInterfaceAE.openFileDir(t.file).catch(simpleAlert)) : e.altKey ? (cancelBubble(e), S.getDescriptionFromScriptFile(t.file).then(function(e) {
            simpleAlert("Script Description", t.name + ":\n" + (e || "This script has no description."))
        }).catch(function(e) {
            simpleAlert("Script Description", "This script has no description.")
        })) : (userHints.show("afterRunningJsxFile"), S.runJsxFile(t))
    }, S.selectAndRunJsxFile = function() {
        AEfilePickerPromise("Please select a .jsx or .jsxbin file.", ["jsx", "jsxbin"], !1, "scripts").then(function(e) {
            hostInterfaceAE.evalFile(e)
        }).catch(glLogger.log)
    }, S.getLink = function(e) {
        return licensingOptions && licensingOptions.links && licensingOptions.links[e] || gl.links[e] || ""
    }, S.getBlendingModeByName = function(e) {
        return gl.blendingModes ? getItemById(gl.blendingModes, e, "name") || getItemById(gl.blendingModes, "NORMAL", "name") : {
            name: "NORMAL",
            displayName: "Normal"
        }
    }, S.curDiagram = {
        data: {
            time: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
            vals: [3, 2, 5, 1, 1, 2, 0, 3, 2, 5],
            vals2: [4, -1, 3, -1, 0, 1, 2, 3, 3, 4]
        },
        minX: 0,
        maxX: 12,
        minY: -2,
        maxY: 6,
        propNameX: null,
        charts: [{
            propNameY: "vals",
            type: "area",
            style: S.drawingOptions[0] || defaultDrawingOptions[0]
        }],
        axisX: !0,
        axisY: !0,
        arrowX: !0,
        arrowY: !0,
        bufferX: 0,
        bufferOffsetX: 50,
        bufferY: 10,
        bufferOffsetY: 50,
        marginX: 10,
        marginY: 10,
        axesStrokeWidth: 5,
        axesStrokeColor: {
            r: 255,
            g: 255,
            b: 255,
            a: 255
        },
        axesStyle: drawingOptionHelpers.drawingOptionFactory({
            id: 9999999999,
            addFill: !1,
            addStroke: !0,
            strokeJoin: 1,
            strokeCap: 2,
            strokeWidth: 5,
            strokeColor: {
                r: 255,
                g: 255,
                b: 255,
                a: 255
            }
        }),
        diagramStrokeWidth: 2,
        width: 1500,
        height: 900,
        detail: 90
    }, S.curDiagramComp = null, S.curDiagramPropNamesX = [], S.curDiagramPropNamesY = [], S.curDiagramChartTypes = [{
        name: "area",
        displayName: "Area Chart"
    }, {
        name: "line",
        displayName: "Line Chart"
    }], S.curDiagramAddChart = function() {
        S.curDiagram.charts.push({
            propNameY: S.curDiagramPropNamesY[0],
            type: "area",
            style: S.drawingOptions[0] || defaultDrawingOptions[0]
        })
    }, S.createDiagramFromFile = function(e) {
        fileImport.require("csvdata", !1, e).then(function(e) {
            var t = sequenceObjFromCsv(e);
            if (objPropCount(t) < 1) throw new Error("No suitable Data found.");
            baseControllerScope().createDiagram(t)
        }).catch(simpleAlert)
    }, S.setCurDiagramDataFromFile = function(e) {
        fileImport.require("csvdata", !1, e).then(function(e) {
            var t = sequenceObjFromCsv(e);
            if (objPropCount(t) < 1) throw new Error("No suitable Data found.");
            S.safeApply(function() {
                S.setCurDiagramData(t), S.updateDiagram()
            })
        }).catch(simpleAlert)
    }, S.setCurDiagramData = function(t) {
        S.curDiagram.data = t, S.curDiagramPropNamesX = getPropNames(t).filter(function(e) {
            return isAscendingOrDescending(t[e])
        }), S.curDiagramPropNamesY = getPropNames(t), S.setCurDiagramPropNameX(null), S.curDiagram.charts = [], S.curDiagramAddChart(), S.setCurDiagramChartPropNameY(S.curDiagram.charts[0], S.curDiagramPropNamesY[0])
    }, S.setCurDiagramPropNameX = function(t) {
        var e;
        S.curDiagram.propNameX = t, S.curDiagramPropNamesY = getPropNames(S.curDiagram.data).filter(function(e) {
            return !S.curDiagram.propNameX || S.curDiagram.data[e].length === S.curDiagram.data[t].length
        }), S.curDiagramPropNamesY.length || (S.curDiagram.propNameX = null, S.curDiagramPropNamesY = getPropNames(S.curDiagram.data)), S.curDiagram.propNameX ? (e = getMinMaxVals(S.curDiagram.data[S.curDiagram.propNameX])).min === e.max ? (S.curDiagram.minX = e.min - 1, S.curDiagram.maxX = e.max + 1) : (S.curDiagram.minX = e.min, S.curDiagram.maxX = e.max) : (S.curDiagram.minX = 0, S.curDiagram.maxX = 100), S.curDiagram.charts.forEach(function(e) {
            -1 === S.curDiagramPropNamesY.indexOf(e.propNameY) && (e.propNameY = S.curDiagramPropNamesY[0])
        })
    }, S.updateRangeY = function() {
        var e = S.curDiagram && S.curDiagram.charts && S.curDiagram.charts[0];
        e && S.setCurDiagramChartPropNameY(e, e.propNameY)
    }, S.setCurDiagramChartPropNameY = function(e, t) {
        e.propNameY = t;
        var r = 1 / 0,
            a = -1 / 0;
        S.curDiagram.charts.forEach(function(e) {
            var t = getMinMaxVals(S.curDiagram.data[e.propNameY]);
            r = Math.min(r, t.min), a = Math.max(a, t.max)
        }), r === a ? (S.curDiagram.minY = r - 1, S.curDiagram.maxY = a + 1) : (S.curDiagram.minY = r, S.curDiagram.maxY = a)
    }, S.curDiagramChanged = function(e) {
        preferences.curDiagramInstantPreview && (e ? S.timeoutAndUpdateDiagram() : S.updateDiagram())
    }, S.timeoutAndUpdateDiagram = function() {
        m && clearTimeout(m), m = setTimeout(S.updateDiagram, 300)
    }, S.updateDiagramPending = !1, S.runUpdateDiagramAfterPending = !1, S.updateDiagram = function() {
        S.curDiagram && S.curDiagram.data && (S.updateDiagramPending ? S.runUpdateDiagramAfterPending = !0 : (S.updateDiagramPending = !0, hostInterfaceAE.updateDiagram(S.curDiagramComp, S.curDiagram).then(function(e) {
            S.updateDiagramPending = !1, S.runUpdateDiagramAfterPending && (S.runUpdateDiagramAfterPending = !1, S.updateDiagram())
        }).catch(function(e) {
            S.updateDiagramPending = !1, S.runUpdateDiagramAfterPending = !1
        })))
    }, S.createDiagram = function(t) {
        var a;
        t && objPropCount(t) ? (S.cancelCreateDiagram = function() {}, a = !(S.applyCreateDiagram = function() {}), new Promise(function(t, r) {
            hostInterfaceAE.run("getActiveComp").then(function(e) {
                t(e)
            }).catch(function(e) {
                a = !0, hostInterfaceAE.addComp({
                    name: "Diagram",
                    width: preferences.defaultMapcompWidth,
                    height: preferences.defaultMapcompHeight,
                    frameRate: preferences.defaultMapcompFrameRate,
                    duration: preferences.defaultMapcompDuration,
                    openInViewer: !0
                }).then(t).catch(r)
            })
        }).then(function(e) {
            S.curDiagramComp = e, S.setCurDiagramData(t), S.curDiagram.width = parseInt(.9 * e.width), S.curDiagram.height = parseInt(.9 * e.height), hostInterfaceAE.createDiagram(e, S.curDiagram), S.setWindowLayoutState("diagrams"), S.cancelCreateDiagram = function() {
                hostInterfaceAE.updateDiagram(S.curDiagramComp).catch(glLogger.log), a && hostInterfaceAE.removeItem(e), S.curDiagramComp = null, S.resetToLastWindowLayoutState()
            }, S.applyCreateDiagram = function() {
                preferences.curDiagramInstantPreview || S.updateDiagram(), S.curDiagramComp = null, S.resetToLastWindowLayoutState()
            }
        }).catch(simpleAlert)) : simpleAlert("No Sequence Data", "Your selected feature has no sequence data which is needed for property charts.")
    }, S.openHelp = function() {
        csInterface.requestOpenExtension("com.markusbergelt.geolayers3.help", "")
    }, S.notifySubscriptionUserMessage = function(e) {
        var t;
        e && (t = e.btns.map(function(t) {
            switch (t.type) {
                case "link":
                    return {
                        displayName: t.text, callback: function(e) {
                            return S.openInDefaultBrowser(S.getLink(t.link) || t.link), !0
                        }
                    };
                default:
                    return
            }
        }), e.displayDuration || t.push({
            displayName: "close",
            callback: function(e) {
                return !0
            }
        }), aespwrapper.aesp.notify(e.text, {
            buttons: t,
            duration: e.displayDuration,
            id: "subscription-user-message"
        }))
    }
}]);
var baseControllerScope = function() {
    return angular.element($("#baseController")).scope()
};
mainNgApp.controller("modalsController", ["$scope", function(c) {
    c.safeApply = function(e) {
        var t = this.$root.$$phase;
        "$apply" == t || "$digest" == t ? e && "function" == typeof e && e() : this.$apply(e)
    }, c.keyCallbacks = {}, c.isAnyModalOpen = function() {
        var t = !1;
        return $("#modalsController .modal").each(function(e) {
            $(this).is(":visible") && (t = !0)
        }), t
    }, c.isModalOpen = function(e) {
        return $("#modalsController #" + e).is(":visible")
    }, c.getActiveOpenModal = function() {
        var r = !1;
        return $("#modalsController .modal").each(function(e) {
            var t = $(this);
            t.is(":visible") && (r = t)
        }), r
    }, c.simpleAlertTitle = "", c.simpleAlertMessage = "", c.simpleAlertIsHint = !1, c.simpleAlertIsHintShuffleable = !1, c.simpleAlertShuffleHint = userHints.shuffleThroughActive, c.simpleAlert = function(e, t, r) {
        e instanceof Error && (t = e.message, e = "Error"), t instanceof Error && (t = t.message), e != gl.userCanceledTaskErrorMessage && t != gl.userCanceledTaskErrorMessage ? (c.safeApply(function() {
            c.simpleAlertIsHint = !!r, c.simpleAlertIsHintShuffleable = !!r && userHints.isShuffleable(), c.simpleAlertTitle = e, c.simpleAlertMessage = t || e
        }), $("#modalSimpleAlert").modal()) : glLogger.log("Suppressed Alert", e, t)
    }, c.keyCallbacks.modalSimpleAlert = {
        enterKeyCallback: function() {
            $("#modalSimpleAlert").modal("hide")
        }
    }, c.finalizationHints = ["Hold ALT/OPT to finalize in preview quality.", "Hold CTRL/CMD to finalize the current frame.", "Hold SHIFT to finalize all Mapcomps.", "Temporarily disabeling Mapcomp Labels can speed up finalization a lot.", "You can limit Finalization to the containing comps work area. Set this up in the preferences."], c.finalizationHintIndex = 0, c.toggleFinalizationHint = function() {
        c.finalizationHintIndex++, c.finalizationHintIndex >= c.finalizationHints.length && (c.finalizationHintIndex = 0)
    }, c.finalizationActive = !1, c.finalizationFinished = !1, c.mapcompWrappersToFinalize = [], c.hasAnyMapcompWrappersToFinalizeError = function() {
        return 0 < c.mapcompWrappersToFinalize.filter(function(e) {
            return 3 == e.status.id
        }).length
    }, $("#modalFinalize").on("hide.bs.modal", function(e) {
        c.finalizationActive = !1, c.finalizationFinished || baseControllerScope().setWindowLayoutStateBusy("canceling Finalization...")
    }), $("#modalFinalize").on("show.bs.modal", function(e) {
        c.finalizationFinished = !1, c.finalizationActive = !0
    }), c.finalizationRenderCandidates = [], c.selectedFinalizationRenderCandidate = null, c.setSelectedFinalizationRenderCandidate = function(e) {
        c.selectedFinalizationRenderCandidate = e
    }, c.addToRenderQueue = function(e) {
        hostInterfaceAE.addToRenderQueue(e, {
            relativePath: preferences.relativeRenderPath,
            createRelativePath: preferences.createRelativeRenderPath,
            absolutePath: preferences.absoluteRenderPath,
            renderPathModeName: preferences.renderPathMode.name
        }).catch(simpleAlert)
    }, c.queueInAme = function(e) {
        hostInterfaceAE.queueInAme(e, {
            relativePath: preferences.relativeRenderPath,
            createRelativePath: preferences.createRelativeRenderPath,
            absolutePath: preferences.absoluteRenderPath,
            renderPathModeName: preferences.renderPathMode.name
        }).catch(simpleAlert)
    }, c.finalize = function(e, r) {
        hostInterfaceAE.setViewerBusy("Finalizing..."), $("#modalFinalize").modal(), c.toggleFinalizationHint(), c.mapcompWrappersToFinalize = e, c.finalizationOptions = r || {}, c.finalizationRenderCandidates = [], c.selectedFinalizationRenderCandidate = null;
        var t = e.map(function(e, t) {
            return function() {
                return hostInterfaceAE.finalize(e, function(e) {
                    c.safeApply(function() {
                        c.mapcompWrappersToFinalize[t].status = e
                    })
                }, r, function() {
                    return c.finalizationActive
                })
            }
        });
        promiseSerial(t).then(function(r) {
            return new Promise(function(t) {
                hostInterfaceAE.getRenderCandidates(r).then(function(e) {
                    c.finalizationRenderCandidates = e.map(function(e) {
                        return e.comp
                    }), c.setSelectedFinalizationRenderCandidate(c.finalizationRenderCandidates[0]), t(r)
                }).catch(function(e) {
                    glLogger.log("getRenderCandidates", e), t(r)
                })
            })
        }).then(function(e) {
            hostInterfaceAE.resetViewerBeforeBusy(), baseControllerScope().resetWindowLayoutStateBusy(), c.safeApply(function() {
                hostInterfaceAE.updateRecentProjects(), c.finalizationFinished = !0
            })
        }).catch(function(e) {
            hostInterfaceAE.resetViewerBeforeBusy(), baseControllerScope().resetWindowLayoutStateBusy(), c.finalizationFinished && simpleAlert("Can't finalize", e && e.message), setTimeout(function() {
                $("#modalFinalize").modal("hide"), baseControllerScope().resetWindowLayoutStateBusy()
            }, 1e3)
        })
    }, c.keyCallbacks.modalFinalize = {
        enterKeyCallback: function() {
            c.finalizationFinished && $("#modalFinalize").modal("hide")
        }
    }, c.selectedLabelTemplateDataFields = [], c.editLabelDataFields = function(r, o, n) {
        return c.modalLabelDataFieldsHeader = n && n.header || "Add Template Label", c.modalLabelDataFieldsNoticeTop = "Please wait...", c.modalLabelDataFieldsShowProgressbar = !0, c.modalLabelDataFieldsConfirmBtnText = n && n.confirmBtnText || "Apply", c.modalLabelDataFieldsCancelBtnText = n && n.cancelBtnText || "Cancel", c.modalLabelDataFieldsShowPrefsCheckbox = !(!n || !n.showPrefsCheckbox), $("#modalLabelDataFields").modal(), new Promise(function(e, t) {
            c.selectedLabelTemplateDataFields = [];
            Promise.all([n && void 0 !== n.viewName ? Promise.resolve(n.viewName) : activeOnlineSearchApis().getCurrentViewDescription(r), baseControllerScope().updateLabelTemplates()]).then(function(e) {
                var t, r = e[0],
                    a = getItemById(e[1], o.id);
                t = n && n.feature && n.feature.properties ? a && c.getMissingDataFieldsForLabelTemplate(a, n.feature) || [] : a && a.dataFields || [], c.safeApply(function() {
                    c.selectedLabelTemplateDataFields = t.map(function(e) {
                        return {
                            type: e.type,
                            propertyName: e.propertyName,
                            value: e.pathToSource || ("NAME" == e.propertyName.toUpperCase() || "FEATURE NAME" == e.propertyName.toUpperCase()) && "Current View" != r && r || e.defaultText || ""
                        }
                    }), c.modalLabelDataFieldsShowProgressbar = !1, c.modalLabelDataFieldsNoticeTop = n && n.noticeTop || "", c.modalLabelDataFieldsNotice = n && n.notice || ""
                })
            }).catch(function(e) {
                $("#modalLabelDataFields").modal("hide"), t(e)
            }), c.editLabelDataFieldsCancel = function() {
                t(new Error(gl.userCanceledTaskErrorMessage))
            }, c.editLabelDataFieldsConfirm = function() {
                var t = n && n.feature && JSON.parse(JSON.stringify(n.feature.properties || {})) || {};
                c.selectedLabelTemplateDataFields.forEach(function(e) {
                    t[e.propertyName] = e.value
                }), e(t)
            }
        })
    }, $("#modalLabelDataFields").on("hidden.bs.modal", function(e) {
        c.editLabelDataFieldsCancel()
    }), c.keyCallbacks.modalLabelDataFields = {
        enterKeyCallback: function() {
            c.editLabelDataFieldsConfirm(), $("#modalLabelDataFields").modal("hide")
        },
        escapeKeyCallback: function() {
            c.editLabelDataFieldsCancel(), $("#modalLabelDataFields").modal("hide")
        }
    }, c.confirmTitle = "", c.confirmQuestions = [], c.confirmCanceBtnText = "", c.confirmOKBtnText = "", c.confirm = function(e, t, r, a) {
        return c.safeApply(function() {
            c.confirmTitle = e || "Please confirm", c.confirmQuestions = (t || e || "").split("\n"), c.confirmCanceBtnText = r || "Cancel", c.confirmOKBtnText = a || "OK", $("#modalConfirm").modal()
        }), new Promise(function(e, t) {
            c.confirmCancel = function() {
                t(new Error(gl.userCanceledTaskErrorMessage))
            }, c.confirmOK = function() {
                e()
            }
        })
    }, $("#modalConfirm").on("hidden.bs.modal", function(e) {
        c.confirmCancel()
    }), c.keyCallbacks.modalConfirm = {
        enterKeyCallback: function() {
            c.confirmOK(), $("#modalConfirm").modal("hide")
        },
        escapeKeyCallback: function() {
            c.confirmCancel(), $("#modalConfirm").modal("hide")
        }
    }, c.purchaseMaptiler = function() {
        var e = "Paste your API Key here";
        c.purchaseMaptilerData = {
            initialApiKey: preferences.maptilerApiKey || e,
            apiKey: preferences.maptilerApiKey || e
        }, $("#modalPurchaseMaptiler").modal(), c.purchaseMaptilerPurchase = function() {
            baseControllerScope().openInDefaultBrowser(baseControllerScope().getLink("purchaseMaptilerMapdata"))
        }, c.purchaseMaptilerConfirm = function() {
            c.purchaseMaptilerData.apiKey != e && (preferences.maptilerApiKey = c.purchaseMaptilerData.apiKey), $("#modalPurchaseMaptiler").modal("hide"), setTimeout(function() {
                csInterface.closeExtension()
            }, 1e3)
        }
    }, c.keyCallbacks.modalPurchaseMaptiler = {
        escapeKeyCallback: function() {
            $("#modalPurchaseMaptiler").modal("hide")
        }
    }, c.actionoptions = function(e, t, r, a) {
        c.safeApply(function() {
            c.actionoptionsTitle = e || "Please choose an option", c.actionoptionsQuestion = t || e || "", c.actionoptionsAry = r, c.actionoptionsUnbindCloseCallback = function() {
                $("#modalActionoptions").off("hidden.bs.modal")
            }, $("#modalActionoptions").modal(), $("#modalActionoptions").on("hidden.bs.modal", a || function() {})
        })
    }, c.create3DLandscapeTexturemapSize = 2048, c.create3DLandscapeHeightmapSize = 256, c.create3DLandscapeCompSpecs = {}, c.create3DLandscapeTextureSizesHaveBeenChangedManually = !1, c.$watch("create3DLandscapeCompSpecs", function(e, t) {
        var r;
        c.create3DLandscapeTextureSizesHaveBeenChangedManually || (r = Math.max(c.create3DLandscapeCompSpecs.width || 1920, c.create3DLandscapeCompSpecs.height || 1080), c.create3DLandscapeTexturemapSize = 1024, c.create3DLandscapeHeightmapSize = 128, 1024 < r && (c.create3DLandscapeTexturemapSize = 2048, c.create3DLandscapeHeightmapSize = 256), 2048 < r && (c.create3DLandscapeTexturemapSize = 4096, c.create3DLandscapeHeightmapSize = 512))
    }, !0), c.create3DLandscape = function(t, r) {
        c.create3DLandscapeTextureSizesHaveBeenChangedManually = !1, new Promise(function(t, e) {
            hostInterfaceAE.run("getActiveComp").then(function(e) {
                t(e)
            }).catch(function(e) {
                t({})
            })
        }).then(function(e) {
            c.create3DLandscapeCompSpecs = {
                name: "3D Landscape",
                width: e.width || 1920,
                height: e.height || 1080,
                duration: e.duration || 30,
                frameRate: e.frameRate || 25,
                pixelAspect: 1
            }, c.safeApply(function() {
                c.create3DLandscapeActionoptionsAry = t, $("#modalCreate3DLandscape").modal(), $("#modalCreate3DLandscape").on("hide.bs.modal", r || function() {})
            })
        })
    }, c.attributionInfo = function(e) {
        c.safeApply(function() {
            c.attributionInfoStyleInterface = e, c.attributionInfoStyleInterfaceCredit = mapStyler.getProviderAttribution(e, []) || "", c.attributionInfoIsGeolayersMapdata = !(!e.requiredStyleSourceVars || !e.requiredStyleSourceVars.length), licensingOptions && licensingOptions.attributionInfo ? c.attributionInfoIsGeolayersMapdata ? (c.attributionInfoText1 = e.attributionInfoText1 ? licensingOptions.attributionInfo[e.attributionInfoText1] || e.attributionInfoText1 : licensingOptions.attributionInfo.text1, c.attributionInfoText2 = e.attributionInfoText2 ? licensingOptions.attributionInfo[e.attributionInfoText2] || e.attributionInfoText2 : licensingOptions.attributionInfo.text2) : (c.attributionInfoText1 = e.attributionInfoText1 ? licensingOptions.attributionInfo[e.attributionInfoText1] || e.attributionInfoText1 : void 0, c.attributionInfoText2 = e.attributionInfoText2 ? licensingOptions.attributionInfo[e.attributionInfoText2] || e.attributionInfoText2 : void 0) : e.attributionInfoText1 || e.attributionInfoText2 ? (c.attributionInfoText1 = e.attributionInfoText1, c.attributionInfoText2 = e.attributionInfoText2) : (c.attributionInfoText1 = void 0, c.attributionInfoText2 = void 0), c.attributionInfoLearnMoreLink = (c.attributionInfoIsGeolayersMapdata ? e.tou || -1 < c.attributionInfoStyleInterfaceCredit.toUpperCase().indexOf("OPENSTREETMAP") && baseControllerScope().getLink("osmAttribution") : e.tou) || void 0, $("#modalAttributionInfo").modal()
        })
    }, c.colorpickerColor = {
        r: 0,
        g: 0,
        b: 0,
        a: 1
    }, c.setColorpickerColorFromTinyColor = function(e) {
        c.safeApply(function() {
            c.colorpickerColor = {
                r: clip(Math.round(e._r), 0, 255),
                g: clip(Math.round(e._g), 0, 255),
                b: clip(Math.round(e._b), 0, 255),
                a: 1
            }
        })
    }, $("#colorpicker").spectrum({
        flat: !0,
        showInput: !0,
        showButtons: !1,
        preferredFormat: "hex",
        move: c.setColorpickerColorFromTinyColor,
        palette: [],
        showPalette: !0,
        showSelectionPalette: !1
    }), c.colorpickerApplyFromRGB = function() {
        $("#colorpicker").spectrum("set", "rgb(" + c.colorpickerColor.r + "," + c.colorpickerColor.g + "," + c.colorpickerColor.b + ")"), c.setColorpickerColorFromTinyColor($("#colorpicker").spectrum("get"))
    }, c.colorpickerApplyPalette = function(e) {
        var n = [];
        e.forEach(function(e) {
            if (e.color && (e = e.color), n.length < 40) {
                for (var t = !0, r = 0; r < n.length; r++)
                    if (a = n[r], o = e, Math.abs(a.r - o.r) < 5 && Math.abs(a.g - o.g) < 5 && Math.abs(a.b - o.b) < 5 && Math.abs(a.a - o.a) < 5) {
                        t = !1;
                        break
                    } t && n.push(e)
            }
            var a, o
        });
        var t = n.map(function(e) {
            return colorsys.rgb2Hex(e.color ? e.color.r : e.r, e.color ? e.color.g : e.g, e.color ? e.color.b : e.b)
        });
        $("#colorpicker").spectrum("option", "palette", t)
    }, c.colorpicker = function(e, t) {
        return $("#modalColorpicker").modal(), baseControllerScope().removeOpenTooltips(), baseControllerScope().isMapcompWrapperSelected() ? mapcompHelpers.getMapcompColors(baseControllerScope().selectedMapcompWrapper).then(function(e) {
            e = e.concat(drawingOptionHelpers.getColors(baseControllerScope().drawingOptions)), c.colorpickerApplyPalette(e)
        }) : mapcompHelpers.getMapcompColors(baseControllerScope().newMapcompWrapper).then(function(e) {
            c.colorpickerApplyPalette(e)
        }), c.colorpickerColor = e, c.colorpickerApplyFromRGB(), new Promise(function(e, t) {
            c.colorpickerApply = function() {
                e(c.colorpickerColor), $("#modalColorpicker").modal("hide")
            }, $("#modalColorpicker").on("hide.bs.modal", function(e) {
                t(new Error(gl.userCanceledTaskErrorMessage))
            })
        })
    }, $("input.sp-input").on("blur", function(e) {
        c.setColorpickerColorFromTinyColor($("#colorpicker").spectrum("get"))
    }), $("#modalColorpicker").on("shown.bs.modal", function(e) {
        $("#colorpicker").spectrum("option", "color", "rgb(" + c.colorpickerColor.r + "," + c.colorpickerColor.g + "," + c.colorpickerColor.b + ")"), c.colorpickerApplyFromRGB();
        var t = $("#modalColorpicker").find("input.sp-input").filter(":first");
        t.focus(), t.select()
    }), c.keyCallbacks.modalColorpicker = {
        enterKeyCallback: function() {
            $("input.sp-input").is(":focus") && c.setColorpickerColorFromTinyColor($("#colorpicker").spectrum("get")), c.colorpickerApply()
        },
        escapeKeyCallback: function() {
            $("#modalColorpicker").modal("hide")
        }
    }, c.matchProperty = function(e, r, a) {
        var o = geojsonHelpers.getUniqueCommonPropertyNames(e);
        return o.length ? new Promise(function(t, e) {
            modalsControllerScope().actionoptions(a || "Select Match Property", r || "To merge data from multiple files you'll need to select a property to reference the same features. If the Features appear in the same order in each File you can click 'Use Feature Index'. Please select a property that is has the same value for the same Feature in all files.", o.sort(function(e, t) {
                return t.indexOf("GEOlayersMatchProperty") - e.indexOf("GEOlayersMatchProperty")
            }).splice(0, 10).map(function(e) {
                return {
                    name: "GEOlayersMatchProperty" === e ? "Use Match Property" : e,
                    do: function() {
                        t(e)
                    },
                    class: "GEOlayersMatchProperty" === e ? "btn-outline-primary" : void 0
                }
            }).concat([{
                name: "Use Feature Index",
                do: function() {
                    t(void 0)
                },
                class: "btn-outline-primary"
            }]), function() {
                e(new Error(gl.userCanceledTaskErrorMessage))
            })
        }) : Promise.resolve(void 0)
    }, c.editDataTitle = "", c.editDataQuestion = "", c.editDataCanceBtnText = "", c.editDataOKBtnText = "", c.editDataPayloadAry = [], c.editData = function(e, t, r, a, o) {
        var n, i, s = [];
        for (var l in e) e.hasOwnProperty(l) && ("string" == (i = typeof(n = e[l])) && "FALSE" == n.toUpperCase() && (n = !(i = "boolean")), "string" == i && "TRUE" == n.toUpperCase() && (i = "boolean", n = !0), "string" != i && "number" != i && "boolean" != i || s.push({
            type: i,
            key: l,
            val: n
        }));
        return c.safeApply(function() {
            c.editDataTitle = t || "Edit", c.editDataQuestion = r || "", c.editDataCanceBtnText = a || "Cancel", c.editDataOKBtnText = o || "Apply", c.editDataPayloadAry = s, $("#modalEditData").modal(), setTimeout(function() {
                var e = $("#modalEditData").find("input").filter(":first");
                e.focus(), e.select()
            }, 300)
        }), new Promise(function(e, t) {
            c.editDataCancel = function() {
                $("#modalEditData").modal("hide"), t(new Error(gl.userCanceledTaskErrorMessage))
            }, c.editDataOK = function() {
                $("#modalEditData").modal("hide"), e(c.editDataPayloadAry.reduce(function(e, t) {
                    return e[t.key] = t.val, e
                }, {}))
            }
        })
    }, c.keyCallbacks.modalEditData = {
        enterKeyCallback: function() {
            c.editDataOK()
        },
        escapeKeyCallback: function() {
            c.editDataCancel()
        }
    }, c.editSliderValueTitle = "", c.editSliderValueQuestion = "", c.editSliderValue = function(e, t, r, a, o, n, i, s, l, p) {
        return c.safeApply(function() {
            c.editSliderValueValue = e || 0, c.editSliderValueTitle = i || "Edit", c.editSliderValueQuestion = s || "", c.editSliderValueOKBtnText = l || "Apply", c.editSliderValuecancelBtnText = p || "Cancel", c.editSliderValueSMin = t || 0, c.editSliderValueMin = a || 0, c.editSliderValueSMax = r || 0, c.editSliderValueMax = o || 0, c.editSliderValueStep = n || 0, $("#modalEditSliderValue").modal(), setTimeout(function() {
                var e = $("#modalEditSliderValue").find("input").filter(":last");
                e.focus(), e.select()
            }, 300)
        }), new Promise(function(e, t) {
            c.editSliderValueCancel = function() {
                $("#modalEditSliderValue").modal("hide"), t(new Error(gl.userCanceledTaskErrorMessage))
            }, c.editSliderValueOK = function() {
                $("#modalEditSliderValue").modal("hide"), e(c.editSliderValueValue)
            }
        })
    }, c.keyCallbacks.modalEditSliderValue = {
        enterKeyCallback: function() {
            c.editSliderValueOK()
        },
        escapeKeyCallback: function() {
            c.editSliderValueCancel()
        }
    }
}]);
var modalsControllerScope = function() {
        return angular.element($("#modalsController")).scope()
    },
    simpleAlert = function(e, t, r) {
        modalsControllerScope().simpleAlert(e, t, r)
    },
    allreadyAllerted = [],
    simpleAlertOnce = function(e, t, r) {
        if (e instanceof Error) {
            if (-1 == allreadyAllerted.indexOf(e.message)) return modalsControllerScope().simpleAlert(e, t), allreadyAllerted.push(e.message), !0
        } else if (t instanceof Error) {
            var a = e + t.message;
            if (-1 == allreadyAllerted.indexOf(a)) return modalsControllerScope().simpleAlert(e, t, r), allreadyAllerted.push(a), !0
        } else {
            a = e + (t || "");
            if (-1 == allreadyAllerted.indexOf(a)) return modalsControllerScope().simpleAlert(e, t, r), allreadyAllerted.push(a), !0
        }
        return !1
    },
    confirm = function(e, t, r, a) {
        return modalsControllerScope().confirm(e, t, r, a)
    },
    confirmAllreadyShown = [],
    confirmOnce = function(e, t, r, a) {
        var o = e + (t || "");
        return -1 == confirmAllreadyShown.indexOf(o) ? (confirmAllreadyShown.push(o), confirm(e, t, r, a)) : Promise.reject(new Error("confirm dialog allready shown"))
    },
    pickColor = function(e, t) {
        return modalsControllerScope().colorpicker(e, t)
    };
mainNgApp.controller("mapcompNavController", ["$scope", function(s) {
    var r, o;
    s.resetRotation = function() {
        mainUiMap.easeTo({
            bearing: 0,
            pitch: 0
        }), mainUiMap.once("moveend", function() {
            a({
                bearing: !0,
                pitch: !0
            })
        })
    };

    function e(e, t) {
        (t || e.originalEvent instanceof MouseEvent || e.originalEvent instanceof WheelEvent) && ("zoomend" == e.type && mapcompHelpers.isMapcompWrapper(baseControllerScope().selectedMapcompWrapper) && u(baseControllerScope().selectedMapcompWrapper), a({
            latitude: "dragend" == e.type || "zoomend" == e.type || void 0,
            longitude: "dragend" == e.type || "zoomend" == e.type || void 0,
            zoom: "zoomend" == e.type || void 0,
            bearing: "rotateend" == e.type || "pitchend" == e.type || void 0,
            pitch: "pitchend" == e.type || "rotateend" == e.type || void 0
        }))
    }
    var n = {},
        a = function(e) {
            n = {
                latitude: e.latitude || n.latitude || void 0,
                longitude: e.longitude || n.longitude || void 0,
                zoom: e.zoom || n.zoom || void 0,
                bearing: e.bearing || n.bearing || void 0,
                pitch: e.pitch || n.pitch || void 0
            }, r && clearTimeout(r), r = setTimeout(function() {
                r = null, p(baseControllerScope().selectedMapcompWrapper, n)
            }, 300)
        };
    s.setSelectedMapcompViewToMainUiMap = function() {
        p(baseControllerScope().selectedMapcompWrapper, {}, !0)
    };

    function i(t, e) {
        o = !1, mapcompHelpers.isMapcompWrapper(t) && (r && clearTimeout(r), baseControllerScope().isMainUiMapSyncedWithMapcomp() && ((e || t.data.syncGeo) && mainUiMap.setCenter([t.view.longitude, t.view.latitude]), (e || t.data.syncZoom) && (mainUiMap.setZoom(c(t.view.zoom, t)), s.safeApply(function() {
            var e = mapcompHelpers.clipZoom(t.view.zoom, t);
            s.zoomVal1 = Math.floor(e), s.zoomVal2 = e - Math.floor(e)
        })), (e || t.data.syncRotation) && mainUiMap.setBearing(360 - normalizeX(t.view.bearing, 360).x), (e || t.data.syncRotation) && mainUiMap.setPitch(t.view.pitch)))
    }

    function l(t) {
        var e = baseControllerScope().selectedMapcompWrapper;
        mapcompHelpers.isMapcompWrapper(e) && (o = !0, hostInterfaceAE.updateMapPivot(e).then(function(e) {
            t && i(e), o = !1
        }).catch(function(e) {
            o = !1, glLogger.log("can't updateMapPivotUiMapFromMapcomp", e)
        }))
    }
    var p = function(e, t, r) {
            var a;
            n = {}, baseControllerScope().windowLayoutState.mainUiMapControlsMapcomp && !o && mapcompHelpers.isMapcompWrapper(e) && (a = {
                latitude: e.data.syncGeo && null != t.latitude || r ? mainUiMap.getCenter().lat : void 0,
                longitude: e.data.syncGeo && null != t.longitude || r ? mainUiMap.getCenter().lng : void 0,
                zoom: e.data.syncZoom && null != t.zoom || r ? mapcompHelpers.clipZoom(s.zoomVal1 + s.zoomVal2, e) : void 0,
                bearing: e.data.syncRotation && null != t.bearing || r ? 360 - mainUiMap.getBearing() : void 0,
                pitch: e.data.syncRotation && null != t.pitch || r ? mainUiMap.getPitch() : void 0
            }, 0 < ["latitude", "longitude", "zoom", "bearing", "pitch"].filter(function(e) {
                return void 0 !== a[e]
            }).length && (s.triggerUpdateMapcompViewSpinner(), hostInterfaceAE.setViewAtTimeAndPreview(mapcompHelpers.getFirstInstanceRefLinkMapcompOrSelf(e, baseControllerScope().mapcompWrappers), a, {
                smoothen: preferences.smoothenView,
                easeIn: preferences.smoothenViewEaseIn,
                easeOut: preferences.smoothenViewEaseOut
            }).then(function(t) {
                promiseSerial(mapcompHelpers.getAllRelatedLinkedMapcomps(t, baseControllerScope().mapcompWrappers).map(function(e) {
                    return function() {
                        return e != t ? hostInterfaceAE.previewAtTime(e) : Promise.resolve(e)
                    }
                }))
            }).catch(simpleAlertOnce)))
        },
        c = function(e, t, r) {
            var a = 1920,
                o = 1080;
            t && t.comp && (a = t.comp.width, o = t.comp.height);
            var n = Math.max(zoomDiffByResolution(mainUiMap.getContainer().offsetWidth, a), zoomDiffByResolution(mainUiMap.getContainer().offsetHeight, o));
            return mapcompHelpers.isMapcompWrapper(t) && !r ? mapcompHelpers.clipZoom(e, t) - n : e - n
        },
        u = function(e) {
            var t = 1920,
                r = 1080;
            e && e.comp && (t = e.comp.width, r = e.comp.height);
            var a = mainUiMap.getZoom() + Math.max(zoomDiffByResolution(mainUiMap.getContainer().offsetWidth, t), zoomDiffByResolution(mainUiMap.getContainer().offsetHeight, r));
            s.safeApply(function() {
                s.zoomVal1 = Math.floor(a), s.zoomVal2 = a - Math.floor(a)
            })
        };
    s.setMapcompSyncsGlobally = function(e) {
        var t = baseControllerScope().selectedMapcompWrapper;
        mapcompHelpers.isMapcompWrapper(t) && (t.data.syncGeo = !!e, t.data.syncZoom = !!e, t.data.syncRotation = !!e, l(!!e))
    }, s.getMapcompSyncGlobally = function() {
        var e = baseControllerScope().selectedMapcompWrapper;
        if (mapcompHelpers.isMapcompWrapper(e)) return !!(e.data.syncGeo || e.data.syncZoom || e.data.syncRotation)
    }, s.updateMapcompSyncGlobally = function() {
        preferences.syncMapviewGlobally && s.safeApply(function() {
            s.helper.mapcompSyncGlobally = s.getMapcompSyncGlobally()
        })
    }, s.helper = {
        mapcompSyncGlobally: s.getMapcompSyncGlobally()
    };
    var m;
    s.updateUiMapFromSelectedMapcomp = function() {
        var e = baseControllerScope().selectedMapcompWrapper;
        mapcompHelpers.isMapcompWrapper(e) && (o = !0, hostInterfaceAE.getMapcompWrapper(e).then(function(r) {
            var t = !1,
                e = baseControllerScope().mapcompWrappers;
            return e && e.length && e.forEach(function(e) {
                r.comp.id == e.comp.id && (r.comp.name == e.comp.name && r.containingComp.name == e.containingComp.name && r.containingComp.id == e.containingComp.id && r.layer.name == e.layer.name || (t = !0))
            }), t ? new Promise(function(t, e) {
                hostInterfaceAE.repairMapcompExpressions(r).then(function() {
                    return baseControllerScope().updateMapcompWrappers()
                }).then(function() {
                    return hostInterfaceAE.getMapcompWrapper(r)
                }).then(function(e) {
                    t(e)
                }).catch(function(e) {
                    t(r)
                })
            }) : Promise.resolve(r)
        }).then(function(e) {
            baseControllerScope().isMainUiMapSyncedWithMapcomp() && !s.isMapMoving ? (i(e), baseControllerScope().selectedMapcompWrapper = e, s.updateMapcompSyncGlobally()) : o = !1, s.updateMainUiMapMapcompView(e)
        }).catch(function(e) {
            baseControllerScope().updateMapcompWrappers(), baseControllerScope().updateLabelTemplates(), baseControllerScope().clearMainUiMapMapcompView(), o = !1, glLogger.error("updateUiMapFromSelectedMapcomp", e)
        }))
    }, s.triggerUpdateMapcompViewSpinner = function() {
        s.safeApply(function() {
            s.showUpdateMapcompViewSpinner = !0
        }), setTimeout(function() {
            s.$apply(function() {
                s.showUpdateMapcompViewSpinner = !1
            })
        }, 600)
    }, s.isMapMoving = !1, s.addNavEventListeners = function() {
        mainUiMap.on("movestart", function() {
            s.isMapMoving = !0, r && clearTimeout(r)
        }), mainUiMap.on("move", function(e) {
            mapcompHelpers.isMapcompWrapper(baseControllerScope().selectedMapcompWrapper) && baseControllerScope().isMainUiMapSyncedWithMapcomp() || u(mapcompHelpers.isMapcompWrapper(baseControllerScope().selectedMapcompWrapper) && baseControllerScope().selectedMapcompWrapper || void 0), baseControllerScope().isMainUiMapSyncedWithMapcomp() && e.originalEvent instanceof MouseEvent && mainUiMapHelpers.mapcompViewMove()
        }), mainUiMap.on("moveend", function() {
            s.isMapMoving = !1, browserControllerScope().windowLayoutState.browser && browserControllerScope().filterToggles.inView && browserControllerScope().timeoutAndUpdateFilter()
        }), mainUiMap.on("dragend", e), mainUiMap.on("zoomend", e), mainUiMap.on("rotateend", e), mainUiMap.on("pitchend", e), mainUiMap.on("resize", function(e) {
            baseControllerScope().isMainUiMapSyncedWithMapcomp() && s.updateMainUiMapZoom()
        })
    }, s.addNavEventListeners(), s.safeApply = function(e) {
        var t = this.$root.$$phase;
        "$apply" == t || "$digest" == t ? e && "function" == typeof e && e() : this.$apply(e)
    }, s.showUpdateMapcompViewSpinner = !1, s.zoomVal1 = 1, s.zoomVal2 = 0, s.updateMapPivotUiMapFromMapcomp = l, $("#collapseMapcmps").on("hidden.bs.collapse", function(e) {
        mainUiMap.resize()
    }), s.updateMainUiMapZoom = function() {
        mapcompHelpers.isMapcompWrapper(baseControllerScope().selectedMapcompWrapper) && mainUiMap.setZoom(c(s.zoomVal1 + s.zoomVal2, baseControllerScope().selectedMapcompWrapper))
    }, s.setMainUiMapZoom = function(e, t, r) {
        var a = baseControllerScope().selectedMapcompWrapper,
            o = mapcompHelpers.isMapcompWrapper(a) && baseControllerScope().isMainUiMapSyncedWithMapcomp(),
            n = clip(s.zoomVal1 + (e || 0), 0, gl.globalMaxZoom);
        o && (n = mapcompHelpers.clipZoom(n, a), m && clearTimeout(m), m = setTimeout(function() {
            p(baseControllerScope().selectedMapcompWrapper, {
                zoom: !0
            })
        }, 300)), s.zoomVal1 = n;
        var i = c(s.zoomVal1 + s.zoomVal2, baseControllerScope().selectedMapcompWrapper, !o);
        t ? mainUiMap.setZoom(i) : mainUiMap.zoomTo(i)
    }, s.setMainUiMapViewToMapcompView = i, s.highlightSetViewKeyframes = !1, s.setViewKeyframes = function() {
        s.highlightSetViewKeyframes = !1, s.triggerUpdateMapcompViewSpinner(), hostInterfaceAE.setViewKeyframes(mapcompHelpers.getFirstInstanceRefLinkMapcompOrSelf(baseControllerScope().selectedMapcompWrapper, baseControllerScope().mapcompWrappers), void 0, !0, {
            smoothen: preferences.smoothenView,
            easeIn: preferences.smoothenViewEaseIn,
            easeOut: preferences.smoothenViewEaseOut
        }).catch(glLogger.log), userHints.showSorted("afterKeyframingView")
    }
}]);
var mapcompNavControllerScope = function() {
    return angular.element($("#mapcompNavController")).scope()
};
mainNgApp.controller("browserController", ["$scope", function(g) {
    function a(e) {
        return !!e.isFavoriteFeatureCollection
    }
    g.safeApply = function(e) {
        var t = this.$root.$$phase;
        "$apply" == t || "$digest" == t ? e && "function" == typeof e && e() : this.$apply(e)
    }, g.getFeatureDepthIndex = geojsonHelpers.getFeatureDepthIndex, g.toggleExpandFeatureCollection = function(e) {
        geojsonHelpers.isFeaturecollection(e) && (!0 === e.isExpanded ? e.isExpanded = !1 : e.isExpanded = !0, g.updateDisplayItems())
    }, g.updateDisplayItems = function() {
        var r, a;
        g.selectedFeatures.length || "selected" !== g.filterStr ? (a = [], g.geojsons.forEach(function(e) {
            e.GEOlayersDepthIndex = 0, a = a.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !0, function(e) {
                return !(!0 !== e.isExpanded && !g.displayItemsFilter)
            }, function(e) {
                return !0
            }, !0, !1, !0))
        }), a = g.displayItemsFilter ? (a = g.filterFeatures(a)).filter(function(e, t) {
            return r = a[t + 1], !geojsonHelpers.isFeaturecollection(e) || !(!r || !(geojsonHelpers.isFeature(r) || geojsonHelpers.getFeatureDepthIndex(e) < geojsonHelpers.getFeatureDepthIndex(r)))
        }) : g.filterFeatures(a), g.safeApply(function() {
            g.items = a
        })) : g.setFilterStr("")
    }, g.scrollToItem = function(e) {
        var t = $("#featureBrowserScrollContainer");
        t.scrollTop = t.scrollHeight
    }, g.getExpandFeatureIconClass = function(e) {
        if ("FEATURECOLLECTION" === e.type.toUpperCase()) return !0 === e.isExpanded || g.displayItemsFilter ? g.iconClasses.isExpanded : g.iconClasses.isCollapsed
    }, g.getFeaturesContainingFeatureCollectionAndIndex = function(e) {
        var a, o, n = [{
                type: "FeatureCollection",
                features: g.geojsons
            }],
            i = -1,
            s = function(e, t) {
                n = t;
                for (var r = 0; r < t.length; r++)
                    if (i < 0)
                        if (o = t[r], geojsonHelpers.isFeaturecollection(o)) {
                            if (o === e) {
                                i = r, a = n;
                                break
                            }
                            n = o.features, s(e, n), n = t
                        } else if (o === e) {
                    i = r, a = n;
                    break
                }
            };
        return s(e, n), -1 < i ? {
            index: i,
            collectionAry: a
        } : null
    }, g.dndIsDragging = !1, g.draggingPointer = {
        draggingPointer: !0
    }, g.dragOver = function(e) {}, g.dndSpliceSelectedItems = function() {
        g.items = g.items.filter(function(e) {
            return !e.isSelected
        })
    }, g.removeBtnClick = function(e) {
        e.shiftKey ? g.clearBrowser() : g.removeSelectedFeatures()
    }, g.clearBrowser = function() {
        g.geojsons = [g.geojsons[0]], g.updateDisplayItems(), g.selectedFeatures = []
    }, g.removeSelectedFeatures = function(e) {
        var r = !1,
            a = function(e) {
                for (var t = 0; t < e.length; t++) e[t].isSelected && !e[t].isNotRemovable ? (e[t] && e[t].properties && e[t].properties.GEOlayersFavorit && (r = !0), e.splice(t, 1), e[t] && e[t].GEOlayersPendingFeature && e[t].cancelJob && e[t].cancelJob(), t--) : geojsonHelpers.isFeaturecollection(e[t]) && a(e[t].features)
            };
        a(g.geojsons), 1 != e && g.updateDisplayItems(), r && g.timeoutAndSaveFavoriteFeatureCollection(), g.selectedFeatures = []
    }, g.dndDropFeature2 = function(e, t, r) {
        g.dndIsDragging = !1;
        var a, o, n, i, s, l, p = angular.element($("#featureBrowserScrollContainer")).scope(),
            c = g.getSelectedItems(),
            u = g.items[Math.max(0, r - 2 + p.startIndex)];
        g.dndIsCopyDrag || g.removeSelectedFeatures(!0), 0 < $(".isdraggedoverfeaturecollection").length && (n = 0, i = -2, $("#featureBrowserScrollContainer").children().each(function() {
            i++, (s = $(this)).hasClass("dndPlaceholder") && (n = 1), s.hasClass("isdraggedoverfeaturecollection") && (a = g.items[Math.max(0, i - n + p.startIndex)])
        }), $(".isdraggedoverfeaturecollection").removeClass("isdraggedoverfeaturecollection")), l = a ? {
            collectionAry: a.features,
            index: -1
        } : 0 === r ? {
            collectionAry: g.geojsons,
            index: g.geojsons.length - 1
        } : geojsonHelpers.isFeaturecollection(u) && u.isExpanded ? {
            collectionAry: u.features,
            index: -1
        } : g.getFeaturesContainingFeatureCollectionAndIndex(u);
        var m = [],
            f = [];
        c.filter(geojsonHelpers.isFeaturecollection).forEach(function(e) {
            f = geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, void 0, !0, !0).concat(f)
        }), c.forEach(function(e) {
            -1 == f.indexOf(e) && m.push(e)
        }), l ? m.forEach(function(e, t) {
            g.dndIsCopyDrag && (e = JSON.parse(JSON.stringify(e))), l.collectionAry.splice(l.index + 1 + t, 0, e)
        }) : (glLogger.log("error finding dragdestination in dataset"), m.forEach(function(e) {
            g.dndIsCopyDrag && (e = JSON.parse(JSON.stringify(e))), g.geojsons.push(e)
        }));
        var d = geojsonHelpers.getFeaturesAryFromGeoJsonObj(g.geojsons[0], !1, void 0, void 0, !0);
        return d && 0 < d.length && (allDraggedFeatures = geojsonHelpers.getFeaturesAryFromGeoJsonObj(turf.featureCollection(c), !1, void 0, void 0, !0, !0), allDraggedFeatures.forEach(function(e) {
            e.properties && e.properties.GEOlayersFavorit && (o = !0), -1 < d.indexOf(e) ? (e.properties ? e.properties.GEOlayersFavorit = 1 : e.properties = {
                GEOlayersFavorit: 1
            }, o = !0) : e.properties && delete e.properties.GEOlayersFavorit
        })), o && g.timeoutAndSaveFavoriteFeatureCollection(), g.selectedFeatures = g.getSelectedItems(), g.updateDisplayItems(), !0
    }, g.dndDragstartFeature = function(e, t) {
        t.altKey ? g.dndIsCopyDrag = !0 : g.dndIsCopyDrag = !1, g.dndIsDragging = !0, e.isSelected || g.clickedFeature(e, {}), g.selectedFeatures.forEach(function(e) {
            a(e) && (e.isSelected = !1)
        }), g.dndIsCopyDrag || g.dndSpliceSelectedItems()
    }, g.dndDragendFeature = function(e, t) {
        g.dndIsDragging && (g.dndIsDragging = !1, g.updateDisplayItems())
    }, g.dndDragcancelFeature = function() {
        setTimeout(g.updateDisplayItems, 0)
    }, g.selectByCoordinateAndBbox = function(t, r, a) {
        a.originalEvent.shiftKey ? g.getSelectedCollections().forEach(function(e) {
            e.isSelected = !1, geojsonHelpers.normalizeAndGetFeatures(e).forEach(function(e) {
                e.isSelected = !0, selectedAnything = !0
            })
        }) : g.deselectAllFeatures(), geojsonHelpers.normalizeAndGetFeatures(g.geojsons).forEach(function(e) {
            (geojsonHelpers.isPointInPolygon([t.lng, t.lat], e) || geojsonHelpers.isFeaturePoint(e) && geojsonHelpers.isFeatureInBbox(e, r) || geojsonHelpers.isFeatureLinestring(e) && geojsonHelpers.isLinestringInBbox(e, r)) && (a.originalEvent.shiftKey ? e.isSelected = !e.isSelected : e.isSelected = !0)
        }), g.safeApply(function() {
            g.selectionMade().length && (g.filterToggles.lineFeatures = !0, g.filterToggles.pointFeatures = !0, g.filterToggles.polygonFeatures = !0, g.filterToggles.inView = !1, g.setFilterStr("selected"))
        })
    }, g.clickedFeature = function(e, t) {
        if (t.shiftKey) {
            if (null !== g.lastClickedFeatureWithoutShift) {
                var r = g.items.indexOf(e),
                    a = g.items.indexOf(g.lastClickedFeatureWithoutShift);
                g.deselectAllFeatures();
                for (var o = Math.min(a, r); o <= Math.max(a, r); o++) g.items[o] && (g.items[o].isSelected = !0)
            }
        } else isCtrlOrMetaKeypressed(t) || g.deselectAllFeatures(), !0 === (g.lastClickedFeatureWithoutShift = e).isSelected ? e.isSelected = !1 : e.isSelected = !0;
        g.selectionMade()
    }, g.clickedBrowserSomewhere = function(e) {
        "featureBrowserScrollContainer" === e.originalEvent.target.id && (g.deselectAllFeatures(), g.selectionMade(), g.updateDisplayItems())
    }, g.selectionMade = function() {
        return g.selectedFeatures = g.getSelectedItems(), g.onlyFavoritesSelected = !0, g.selectedFeatures.forEach(function(e) {
            (e.properties && e.properties.GEOlayersFavorit || e == g.geojsons[0]) && (g.onlyFavoritesSelected = !1)
        }), g.selectedFeatures
    }, g.lastClickedFeatureWithoutShift = null, g.deselectAllFeatures = function(t) {
        t = t || [], g.geojsons.forEach(function(e) {
            t = t.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, void 0, !0))
        }), t.forEach(function(e) {
            e.isSelected = !1
        })
    }, g.refreshNames = function() {
        var t = [];
        g.geojsons.forEach(function(e) {
            t = t.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, void 0, !0))
        }), t.forEach(function(e) {
            var t, r;
            e.properties && e.properties.GEOlayersDisplayName && (t = e.properties.GEOlayersDisplayName, delete e.properties.GEOlayersDisplayName, r = getNameOfGeoJSONNode(e), e.properties.GEOlayersDisplayName = "Feature" != r && r || t)
        })
    }, g.nameFeatureByCertainProp = function(e, t) {
        e.properties && e.properties.GEOlayersDisplayName && (delete e.properties.GEOlayersDisplayName, e.properties.GEOlayersDisplayName = getNameOfGeoJSONNode(e, [t]))
    }, g.nameAllBrotherFeaturesByProp = function(e, t) {
        var r = g.getFeaturesContainingFeatureCollectionAndIndex(e);
        r && r.collectionAry.forEach(function(e) {
            g.nameFeatureByCertainProp(e, t)
        })
    }, g.getIsSelectedClass = function(e) {
        return !0 === e.isSelected ? "listitemselected" : ""
    }, g.getParentFeatureCollectionAndIndex = function(e) {
        var t = [];
        g.geojsons.forEach(function(e) {
            t = t.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, function(e) {
                return !1
            }, !0))
        }), t = [turf.featureCollection(g.geojsons)].concat(t);
        for (var r = 0; r < t.length; r++)
            if (-1 < t[r].features.indexOf(e)) return {
                featureCollection: t[r],
                index: t[r].features.indexOf(e)
            }
    }, g.getSelectedFeatures = function() {
        var t = [],
            r = [];
        return g.geojsons.forEach(function(e) {
            t = t.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, function(e) {
                return !0 === e.isSelected
            }, !1)), r = r.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, function(e) {
                return !1
            }, !0))
        }), r.forEach(function(e) {
            !0 === e.isSelected && (t = t.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, void 0, !1)))
        }), g.filterFeatures(t).map(function(e) {
            return geojsonHelpers.getBbox(e), geojsonHelpers.getLabelCoordinates(e), e
        })
    }, g.getSelectedItems = function(r) {
        var a = [],
            o = function(e) {
                for (var t = 0; t < e.length; t++) e[t].isSelected && (r && (geojsonHelpers.getLabelCoordinates(e[t]), geojsonHelpers.getBbox(e[t])), a.push(e[t])), geojsonHelpers.isFeaturecollection(e[t]) && o(e[t].features)
            };
        return o(g.geojsons), a
    }, g.filterFeatures = function(e) {
        return 0 == g.filterToggles.pointFeatures && 0 == g.filterToggles.lineFeatures && 0 == g.filterToggles.polygonFeatures || (e = e.filter(function(e) {
            return !!geojsonHelpers.isFeaturecollection(e) || (!1 !== g.filterToggles.pointFeatures || !geojsonHelpers.isFeaturePoint(e)) && ((!1 !== g.filterToggles.lineFeatures || !geojsonHelpers.isFeatureLinestring(e)) && (!1 !== g.filterToggles.polygonFeatures || !geojsonHelpers.isFeaturePolygon(e)))
        })), g.filterToggles.inView && (e = e.filter(function(e) {
            return !!geojsonHelpers.isFeaturecollection(e) || mainUiMapHelpers.isFeatureInMainUIMapBounds(e)
        })), g.displayItemsFilter && (e = e.filter(g.displayItemsFilter)), e
    }, g.getSelectedCollections = function() {
        var t = [];
        return g.geojsons.forEach(function(e) {
            t = t.concat(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, function(e) {
                return !1
            }, !0))
        }), t.filter(function(e) {
            return !0 === e.isSelected
        })
    };

    function s(e, t) {
        var r = g.getParentFeatureCollectionAndIndex(t);
        r ? (r.featureCollection.features.splice(r.index, 0, e), t.properties && t.properties.GEOlayersFavorit && (e.properties = e.properties || {}, e.properties.GEOlayersFavorit = !0), !e.GEOlayersPendingFeature && t.properties && t.properties.GEOlayersFavorit && g.timeoutAndSaveFavoriteFeatureCollection()) : g.geojsons.push(e)
    }
    g.addGeoJSONtoBrowser = function(e, t, r) {
        g.setFilterStr(""), e.isExpanded = !1, g.deselectAllFeatures(geojsonHelpers.getFeaturesAryFromGeoJsonObj(e, !1, void 0, void 0, !0)), t && (g.lastClickedFeatureWithoutShift = null, e.isSelected = !0), a(e) ? g.geojsons = [e].concat(g.geojsons) : r ? s(e, r) : g.geojsons.push(e), g.items = g.geojsons, g.filterToggles.inView = !1, g.filterToggles.pointFeatures = !0, g.filterToggles.lineFeatures = !0, g.filterToggles.polygonFeatures = !0, g.selectedFeatures = g.getSelectedItems(), g.updateDisplayItems()
    };

    function l(r) {
        var a = !1,
            o = function(e) {
                for (var t = 0; t < e.length; t++) {
                    if (!a && e[t].GEOlayersPendingId == r) {
                        e.splice(t, 1), a = !0;
                        break
                    }!a && geojsonHelpers.isFeaturecollection(e[t]) && o(e[t].features)
                }
            };
        o(g.geojsons)
    }
    g.addGeoJSONtoBrowserPending = function(e, t) {
        g.addGeoJSONtoBrowserPendingPromise(e, t).catch(function(e) {
            simpleAlert("Error importing Feature", e && e.message)
        })
    }, g.addGeoJSONtoBrowserPendingPromise = function(e, o) {
        var n = "pending" + String((new Date).getTime()),
            i = turf.featureCollection([]);
        return i.properties = {
            name: o && o.pendingName || "Features coming up..."
        }, i.GEOlayersPendingFeature = !0, i.GEOlayersPendingId = n, i.percentage = 100, s(i, o && o.belowFeature), g.updateDisplayItems(), new Promise(function(t, r) {
            var a;
            ((a = e(function(e) {
                g.safeApply(function() {
                    o && o.descriptionFromProgress && (i.properties.name = e.description), i.percentage = e.percentage || 100
                })
            })).promise && a.cancel ? (i.cancelJob = function(e) {
                cancelBubble(e), a.cancel()
            }, new Promise(function(e, t) {
                a.promise.then(e).catch(t)
            })) : a).then(function(e) {
                o && o.resultHandler && (e = o.resultHandler(e)), g.addGeoJSONtoBrowser(e, !0, i), l(n), g.updateDisplayItems(), t(e)
            }).catch(function(e) {
                var t;
                o && o.rejectResultHandler && (t = o.rejectResultHandler(e), g.addGeoJSONtoBrowser(t, !0, i)), l(n), g.updateDisplayItems(), r(e)
            })
        })
    }, g.canUpdateFromSrcUrl = fileImport.canUpdateFromSrcUrl, g.updateFeatureFromSrcUrl = function(t) {
        var r = geojsonHelpers.getFeatureName(t);
        g.addGeoJSONtoBrowserPendingPromise(function(e) {
            return fileImport.updateFromSrcUrl(t)
        }, {
            belowFeature: t,
            pendingName: "Updating Feature...",
            resultHandler: function(e) {
                return geojsonHelpers.getFeatureName(e) !== r && geojsonHelpers.renameFeature(e, r), e
            },
            rejectResultHandler: function(e) {
                return t
            }
        }).then(function(e) {
            aespwrapper.aesp.notify("Updated from: " + fileImport.getSrcUrl(t).replace("http://", "").replace("https://", ""), {
                duration: 3
            })
        }).catch(function(e) {
            simpleAlert("Feature update filed", e)
        }), g.deselectAllFeatures(), t.isSelected = !0, g.removeSelectedFeatures()
    }, g.geojsons = [], fileImport.require("geojson", !1, gl.userPath + "favorites.geojson").then(function(e) {
        e.GEOlayersBrowserIcon = "favorites", e.properties = {
            name: "Favorite Features"
        }, e.isFavoriteFeatureCollection = !0, g.addGeoJSONtoBrowser(e)
    }).catch(function(e) {
        var t = turf.featureCollection([]);
        t.GEOlayersBrowserIcon = "favorites", t.properties = {
            name: "Favorite Features"
        }, t.isFavoriteFeatureCollection = !0, g.addGeoJSONtoBrowser(t)
    });
    var e = !1;
    g.loadDefaultFeatures = function() {
        e || (e = !0, Promise.all(preferences.geojsonFilePaths.filter(function(e) {
            return e && e.length
        }).map(function(r) {
            return new Promise(function(t) {
                fileImport.require("geojson", !1, r).then(function(e) {
                    g.addGeoJSONtoBrowser(e), t(r)
                }).catch(function(e) {
                    e.filePath = r, t(e)
                })
            })
        })).then(function(e) {
            var r = e.filter(function(e) {
                return e instanceof Error
            });
            r.length && confirm("Error importing default Features", "The following files could not be imported:\n" + r.map(function(e) {
                return e.filePath + " (" + e.message + ")"
            }).join("\n") + "\n\nDo you want to keep loading these files on startup or remove them from the default feature paths?", "Keep my Preferences", "Don't load them again").then(function() {
                var t = r.map(function(e) {
                    return e.filePath
                });
                preferences.geojsonFilePaths = preferences.geojsonFilePaths.filter(function(e) {
                    return t.indexOf(e) < 0
                })
            }).catch(function() {})
        }))
    };
    var t = null;
    g.timeoutAndSaveFavoriteFeatureCollection = function() {
        t && clearTimeout(t), t = setTimeout(function() {
            geojsonHelpers.exportGeoJSON(g.geojsons[0], gl.userPath + "favorites.geojson")
        }, 1e4)
    }, g.filterToggles = {
        pointFeatures: !0,
        lineFeatures: !0,
        polygonFeatures: !0,
        inView: !1
    }, g.filterStr = "", g.setFilterStr = function(e) {
        g.filterStr = e, g.updateFilter()
    }, g.selectedFeatures = [], g.showSelectionInMainUIMap = !0, g.fitMainUiMapViewToSelection = !1, g.previewFeaturesInMainUiMap = function() {
        var e;
        g.showSelectionInMainUIMap ? (e = g.getSelectedFeatures(), mainUiMapHelpers.showFeatures(e, preferences.showBboxOnPreviewMap), g.fitMainUiMapViewToSelection && g.fitToFeaturesInMainUiMap()) : mainUiMapHelpers.clearShowFeatures()
    }, g.fitToFeaturesInMainUiMap = function() {
        var e = g.getSelectedFeatures();
        e.length && (baseControllerScope().isMainUiMapSyncedWithMapcomp() ? mapcompNavControllerScope().triggerUpdateMapcompViewSpinner() : mainUiMapHelpers.fitToFeatures(e))
    }, g.dblClickedFeature = function(e, t) {
        baseControllerScope().isMainUiMapSyncedWithMapcomp() ? baseControllerScope().fitMapcompView(baseControllerScope().selectedMapcompWrapper, g.getSelectedFeatures()) : g.fitToFeaturesInMainUiMap()
    }, g.fitMainUiMapViewToSelectionClicked = function() {
        var e = g.getSelectedFeatures();
        g.fitMainUiMapViewToSelection && e.length && !baseControllerScope().isMainUiMapSyncedWithMapcomp() && mainUiMapHelpers.fitToFeatures(e)
    }, g.$watch("selectedFeatures", g.previewFeaturesInMainUiMap), g.filterTypingTimeoutID = null, g.timeoutAndUpdateFilter = function() {
        g.filterTypingTimeoutID && clearTimeout(g.filterTypingTimeoutID), g.filterTypingTimeoutID = setTimeout(function() {
            g.updateFilter()
        }, 500)
    };

    function n(e, a) {
        var t, o, n;
        return "selected" === (a = a.trim()) && (t = function(e) {
            return geojsonHelpers.isFeaturecollection(e) || e.isSelected
        }), t || (o = !["=", "<", ">", "<=", ">=", "!=", "<>"], ["=", "<", ">", "<=", ">=", "!=", "<>"].forEach(function(e) {
            -1 < a.indexOf(e) && (o = e)
        }), o && (n = a.split(o), "=" == o && (o = "=="), t = function(e) {
            if (geojsonHelpers.isFeaturecollection(e)) return !0;
            var t = n[0].trim();
            if (!e.properties || !e.properties[t] && 0 !== e.properties[t]) return "!=" == o || "<>" == o;
            var r = e.properties[t],
                a = n[1].trim();
            switch (o) {
                case "==":
                    return r == a;
                case "<":
                    return r < a;
                case ">":
                    return a < r;
                case "<=":
                    return r <= a;
                case ">=":
                    return a <= r;
                case "!=":
                case "<>":
                    return r != a;
                default:
                    return !1
            }
        })), (t = t || function(e) {
            if (geojsonHelpers.isFeaturecollection(e)) return !0;
            if (e.properties) {
                if (e.properties.hasOwnProperty(a)) return !0;
                var t = a.toUpperCase();
                for (var r in e.properties)
                    if (e.properties.hasOwnProperty(r) && (-1 < r.toUpperCase().indexOf(t) || -1 < String(e.properties[r]).toUpperCase().indexOf(t))) return !0
            }
            return !1
        })(e)
    }
    g.updateFilter = function() {
        var o, e = 0 < g.filterStr.length ? (o = [], g.filterStr.split("&&").map(function(e) {
            return e.split("||")
        }).forEach(function(r) {
            o = o.concat(r.map(function(e, t) {
                return {
                    str: e.trim(),
                    operator: t == r.length - 1 ? "&&" : "||"
                }
            }))
        }), function(e) {
            for (var t, r, a = 0; a < o.length; a++) {
                if (r = o[a], t = n(e, r.str), a >= o.length - 1) return t;
                if ("&&" == r.operator) {
                    if (!t) return !1
                } else if (t) return !0
            }
        }) : null;
        g.displayItemsFilter = e, g.updateDisplayItems()
    }, g.importGeoJsonFromFilePromise = function(t) {
        return g.addGeoJSONtoBrowserPendingPromise(function(i) {
            return new Promise(function(r, e) {
                fileImport.getFileObjs(["geojson"], !0, t).then(function(n) {
                    return 1 < n.length ? (n.sort(function(e, t) {
                        return e.name.localeCompare(t.name)
                    }), new Promise(function(o, e) {
                        for (var t = n[0].name.substr(0, 3), r = !0, a = 1; a < n.length; a++)
                            if (t !== n[a].name.substr(0, 3)) {
                                r = !1;
                                break
                            } r ? confirm("File Sequence import", "Is it a File sequence you are trying to import? GEOlayers can merge the Feature Properties to arrays in order to create data-driven Shape Layer Styles that animate over time. Note that the geometries of the features can not be animated over time. Do you want to merge properties or simply import multiple files?", "Import Multiple Files", "Merge Properties").then(function() {
                            var t, r = n[0],
                                a = n.filter(function(e) {
                                    return e != r
                                });
                            fileImport.requireDataTypeFromFiles([r], ["geojson"]).then(function(e) {
                                return t = e, modalsControllerScope().matchProperty(t)
                            }).then(function(e) {
                                return baseControllerScope().mergePropertiesFromFileSequence(t, a, e, i)
                            }).then(function(e) {
                                e.properties = {
                                    files_sequence: n.map(function(e) {
                                        return e.name
                                    })
                                }, o({
                                    data: [e]
                                })
                            }).catch(e)
                        }).catch(function() {
                            i({
                                percentage: 20
                            }), fileImport.requireDataTypeFromFiles(n, ["geojson"], !0).then(o).catch(e)
                        }) : (i({
                            percentage: 20
                        }), fileImport.requireDataTypeFromFiles(n, ["geojson"], !0).then(o).catch(e))
                    })) : fileImport.requireDataTypeFromFiles(n, ["geojson"], !0)
                }).then(function(e) {
                    i({
                        percentage: 100
                    });
                    var t = e.data || [];
                    t.forEach(function(e) {
                        e.GEOlayersBrowserIcon || (e.GEOlayersBrowserIcon = "file")
                    }), 1 < t.length ? r(turf.featureCollection(t)) : r(t[0])
                }).catch(e)
            })
        })
    }, g.importGeoJsonFromFile = function(e) {
        g.importGeoJsonFromFilePromise(e).catch(function(e) {
            simpleAlert("Error importing File", e && e.message)
        })
    }, g.addFeatureCollection = function(r) {
        var a = turf.featureCollection(r || []);
        a.properties = {
            name: "Feature Collection"
        }, a.isSelected = !0, modalsControllerScope().editData(a.properties, "New Feature Collection").then(function(e) {
            a.properties = e;
            var t = g.getFeaturesContainingFeatureCollectionAndIndex(r && r[0]);
            t ? (g.removeSelectedFeatures(!0), t.collectionAry.splice(t.index, 0, a), g.updateDisplayItems()) : g.addGeoJSONtoBrowser(a, !0), g.clickedFeature(a, {})
        }).catch(glLogger.log)
    }, g.addFeatureCollectionFromSelection = function() {
        var e = g.getSelectedItems(); - 1 < e.indexOf(g.geojsons[0]) || g.addFeatureCollection(e)
    }, g.addCurrentView = function() {
        baseControllerScope().updateMapcompWrappers().then(function(e) {
            baseControllerScope().isMapcompWrapperSelected() ? activeOnlineSearchApis().getCurrentViewDescription(baseControllerScope().selectedMapcompWrapper, "en").then(function(e) {
                return modalsControllerScope().editData({
                    name: (e || "Mapcomp") + " View"
                }, "New Mapcomp View")
            }).then(function(e) {
                g.addGeoJSONtoBrowser(geojsonHelpers.buildViewFeature(baseControllerScope().selectedMapcompWrapper, e.name), !0)
            }).catch(glLogger.log) : simpleAlert("No Mapcomp", "Please create and select a Mapcomp first and try again.")
        })
    }, g.renameFeatures = function() {
        var r, o = g.getSelectedItems().filter(function(e) {
            return !(g.geojsons[0] == e)
        });
        o.length < 1 || (r = {}, o.forEach(function(e, t) {
            r[0 < t ? "Name " + String(t + 1) : "Name"] = geojsonHelpers.getFeatureName(e)
        }), modalsControllerScope().editData(r, "Rename Features").then(function(a) {
            g.safeApply(function() {
                var e = 0,
                    t = !1;
                for (var r in a) a.hasOwnProperty(r) && (geojsonHelpers.getFeatureName(o[e]) != a[r] && (o[e].properties.GEOlayersRenamed = a[r], o[e].properties.GEOlayersFavorit && (t = !0)), e++);
                t && g.timeoutAndSaveFavoriteFeatureCollection()
            })
        }).catch(glLogger.log))
    }, g.setDrawingOptionOfSelectedFeatures = function(t, e) {
        e.isSelected || g.clickedFeature(e, {});
        var r = !1;
        g.getSelectedItems().filter(geojsonHelpers.isFeature).forEach(function(e) {
            e.properties.GEOlayersFavorit && (r = !0), drawingOptionHelpers.setDrawingOptionOfFeature(e, t)
        }), r && g.timeoutAndSaveFavoriteFeatureCollection()
    }, g.removeDrawingOptionOfSelectedFeatures = function(e) {
        e.isSelected || g.clickedFeature(e, {});
        var t = !1;
        g.getSelectedItems().filter(geojsonHelpers.isFeature).forEach(function(e) {
            e.properties.GEOlayersFavorit && (t = !0), drawingOptionHelpers.removeDrawingOptionOfFeature(e)
        }), t && g.timeoutAndSaveFavoriteFeatureCollection()
    }, g.selectedFeatureProperties = function() {
        var t, e = g.getSelectedItems().filter(function(e) {
            return !(g.geojsons[0] == e)
        });
        0 < e.length && (t = e[0], baseControllerScope().editFeatureProperties(t).then(function(e) {
            extendObj(t, e), e.properties.GEOlayersFavorit && g.timeoutAndSaveFavoriteFeatureCollection()
        }).catch(glLogger.log))
    }, g.createFeatureMeshFromSelection = function(e) {
        var t, r, a = g.getSelectedItems(),
            o = geojsonHelpers.normalizeAndGetFeatures(g.getSelectedItems()),
            n = 2 === a.length && a.filter(geojsonHelpers.isFeature)[0],
            i = 2 === a.length && a.filter(geojsonHelpers.isFeaturecollection)[0];
        n && i ? (t = geojsonHelpers.normalizeAndGetFeatures(i), r = geojsonHelpers.getOneToAllMeshFeatureCollectionFromFeatures(n, t, e), g.deselectAllFeatures(), g.addGeoJSONtoBrowser(r, !0)) : 2 <= o.length && o.length <= gl.maxFeaturesForFeatureMesh ? (r = geojsonHelpers.getMeshFeatureCollectionFromFeatures(o, e), g.deselectAllFeatures(), g.addGeoJSONtoBrowser(r, !0)) : simpleAlert("Can't create Feature Mesh", "Please select at least 2 and less than " + gl.maxFeaturesForFeatureMesh + " Features.")
    }, g.createConnectionLineString = function(e) {
        var t, r = geojsonHelpers.normalizeAndGetFeatures(g.getSelectedItems());
        2 <= r.length ? (t = geojsonHelpers.createConnectionLineString(r, e), g.deselectAllFeatures(), g.addGeoJSONtoBrowser(t, !0)) : simpleAlert("Can't connect Features", "Please select at least 2 Features.")
    }, g.getRouteFromSelection = function(e) {
        var t = geojsonHelpers.normalizeAndGetFeatures(g.getSelectedItems());
        2 <= t.length && t.length <= activeOnlineRoutingApi().maxFeatures ? licensingOptions.isTrial && gl.counters.routeReq && gl.counters.routeReq > gl.routeReqL ? simpleAlert("Free trial limitation", "The datarequest limit for the free trial is reached. Routes can't be processed anymore.") : activeOnlineRoutingApi().getRoute(t, e, {
            includeManeuverPoints: preferences.routingIncludeManeuverPoints
        }).then(function(e) {
            gl.counters.routeReq = (gl.counters.routeReq || 0) + 1, hostInterfaceAE.saveCounters(), g.deselectAllFeatures(), g.addGeoJSONtoBrowser(e, !0)
        }).catch(function(e) {
            simpleAlert("Can't create Route", e && e.message)
        }) : simpleAlert("Can't create Route", "Please select at least 2 and less than " + String(activeOnlineRoutingApi().maxFeatures) + " Features.")
    }, g.getCurrentViewFeatures = function() {
        g.addGeoJSONtoBrowserPending(function(r) {
            return new Promise(function(t, e) {
                r({
                    percentage: 20
                }), mapboxGlTileRenderer.getFeaturesFromMainUiMapView().then(function(e) {
                    r({
                        percentage: 50
                    }), t(geojsonHelpers.importNormalization(e, g.getUniqueFirstLevelFeatureName("Current View")))
                }).catch(e)
            })
        })
    }, g.propertyChartFromSelectedFeature = function() {
        var e = g.getSelectedItems(),
            t = geojsonHelpers.getDiagramDataFromFeatures(e);
        baseControllerScope().createDiagram(t)
    }, g.exportBtnClick = function(e) {
        e.shiftKey ? g.exportAllFeaturesBeneathProject() : g.exportSelectedFeatures()
    }, g.exportAllFeaturesBeneathProject = function() {
        var e, t, r, a;
        g.geojsons.length < 2 || (e = hostInterfaceAE.getCurrentProjectPath()) && (t = g.geojsons.filter(function(e, t) {
            return 0 < t
        }), r = JSON.parse(JSON.stringify(1 == t.length && (geojsonHelpers.isFeaturecollection(t[0]) ? t[0] : turf.featureCollection(t)) || turf.featureCollection(t))), geojsonHelpers.clearGEOlayersProps(r), a = path.dirname(e) + path.sep + "features.geojson", fileExport.do(r, a).then(function(e) {
            g.deselectAllFeatures()
        }).then(function(e) {
            aespwrapper.aesp.notify("Saved all Features next to .aep", {
                duration: 1.5
            })
        }).catch(glLogger.error))
    }, g.exportSelectedFeatures = function() {
        var e = g.getSelectedItems(),
            t = JSON.parse(JSON.stringify(1 == e.length && (geojsonHelpers.isFeaturecollection(e[0]) ? e[0] : turf.featureCollection(e)) || turf.featureCollection(e)));
        geojsonHelpers.clearGEOlayersProps(t);
        fileExport.do(t, "features").then(function(e) {
            g.deselectAllFeatures(), g.importGeoJsonFromFile(e)
        }).catch(glLogger.error)
    }, g.mergeSelectedFeatures = function() {
        var t = g.getSelectedItems(),
            r = geojsonHelpers.normalizeAndGetFeatures(t);
        1 < r.length ? g.addGeoJSONtoBrowserPending(function(e) {
            return geojsonHelpers.mergeFeaturesAsync(r, e)
        }, {
            resultHandler: function(e) {
                return 1 == t.length && geojsonHelpers.isFeaturecollection(t[0]) ? e.properties = t[0].properties : geojsonHelpers.renameFeature(e, geojsonHelpers.getFeatureName(e) + " merged"), e
            },
            belowFeature: t[0],
            descriptionFromProgress: !0,
            pendingName: "Merging Features..."
        }) : simpleAlert("Can't Merge Selection", "Please select at least 2 Features or a Feature Collection.")
    }, g.mergeSelectedFeaturesByName = function() {
        var e = g.getSelectedItems(),
            t = geojsonHelpers.normalizeAndGetFeatures(e);
        1 < t.length ? g.addGeoJSONtoBrowserPending(function(e) {
            return geojsonHelpers.mergeFeaturesByPropAsync(t, void 0, e)
        }, {
            resultHandler: function(e) {
                return turf.featureCollection(e)
            },
            belowFeature: e[0],
            pendingName: "Merging Features by Name..."
        }) : simpleAlert("Can't Merge Selection", "Please select at least 2 Features or a Feature Collection.")
    }, g.subtractSelectedFeature = function() {
        var e = g.getSelectedItems(),
            t = geojsonHelpers.normalizeAndGetFeatures(e);
        2 == e.length && 2 == t.length && geojsonHelpers.isFeaturePolygon(t[0]) && geojsonHelpers.isFeaturePolygon(t[1]) ? g.addGeoJSONtoBrowserPending(function() {
            return geojsonHelpers.subtractFeatureAsync(t[0], t[1])
        }, {
            resultHandler: function(e) {
                return geojsonHelpers.renameFeature(e, geojsonHelpers.getFeatureName(e) + " subtracted"), e
            },
            belowFeature: e[0],
            pendingName: "Subtract Feature..."
        }) : simpleAlert("Can't Subtract Feature", "Please select 2 Polygon Features. The lower one will be subtracted from the upper one.")
    }, g.explodeSelectedFeature = function() {
        var e, t, r, a = geojsonHelpers.normalizeAndGetFeatures(g.getSelectedItems())[0];
        a && geojsonHelpers.isFeatureExplodable(a) && (e = !1, a.properties.GEOlayersFavorit && (e = !0), t = geojsonHelpers.explodeMultiFeature(a), geojsonHelpers.renameFeature(t, geojsonHelpers.getFeatureName(t) + " splitted"), (r = g.getParentFeatureCollectionAndIndex(a)) ? (r.featureCollection.features.splice(r.index, 0, t), g.removeSelectedFeatures(), g.clickedFeature(t, {})) : g.addGeoJSONtoBrowser(t, !0), e && g.timeoutAndSaveFavoriteFeatureCollection())
    }, g.meshFromSelectedFeatures = function() {
        var t = g.getSelectedItems(),
            r = geojsonHelpers.normalizeAndGetFeatures(t);
        g.addGeoJSONtoBrowserPending(function(e) {
            return geojsonHelpers.meshFromFeaturesAsync(r, e)
        }, {
            resultHandler: function(e) {
                return geojsonHelpers.isFeaturecollection(t[0]) ? geojsonHelpers.renameFeature(e, geojsonHelpers.getFeatureName(t[0]) + " Lines") : geojsonHelpers.renameFeature(e, geojsonHelpers.getFeatureName(e) + " Lines"), e
            },
            belowFeature: t[0],
            descriptionFromProgress: !0,
            pendingName: "Calculating Lines..."
        })
    }, g.convertToPointSelection = function() {
        var e = g.getSelectedFeatures(),
            t = turf.featureCollection(JSON.parse(JSON.stringify(e.map(geojsonHelpers.convertToPoint))));
        t.properties = {
            name: "Points"
        }, g.addGeoJSONtoBrowser(t, !0)
    }, g.pointsInPolygonsSelection = function() {
        var e, t, r = g.getSelectedFeatures(),
            a = r.filter(geojsonHelpers.isFeatureSinglePoint),
            o = r.filter(geojsonHelpers.isFeaturePolygon);
        o.length && 2 < a.length ? (e = function() {
            g.setWindowLayoutStateBusy("Points inside Polygons"), setTimeout(function() {
                g.addGeoJSONtoBrowser(geojsonHelpers.getPointsInPolygons(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(o))), !0), g.resetToLastWindowLayoutState()
            }, 200)
        }, (t = geojsonHelpers.getVerticiesNr(turf.featureCollection(o))) * a.length > gl.maxCoordinatesForPointsInsidePolygonsWithoutConfirmation ? confirm("Whooops", "You're trying to sort " + a.length + " Points into polygon(s) with " + String(t) + " verticies. This may take a while. Do you want to procceed?").then(function() {
            e()
        }).catch(function() {}) : e()) : simpleAlert("Wrong selection", "Please select at least one Polygon and multiple Point Features.")
    }, g.injectPointPropertiesToPolygonsSelection = function() {
        var e, t, r = g.getSelectedFeatures(),
            a = r.filter(geojsonHelpers.isFeatureSinglePoint),
            o = r.filter(geojsonHelpers.isFeaturePolygon);
        o.length && 2 < a.length ? (e = function() {
            function e(e) {
                g.setWindowLayoutStateBusy("Inject Point Properties into Polygons"), setTimeout(function() {
                    g.addGeoJSONtoBrowser(geojsonHelpers.injectPointPropertiesToPolygons(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(o)), e), !0), g.resetToLastWindowLayoutState()
                }, 200)
            }
            modalsControllerScope().actionoptions("Inject Properties", "How should the proerties be cummulated if multiple points are inside one polygon?", [{
                name: "Form Sum",
                do: function() {
                    e()
                },
                class: "btn-outline-primary"
            }, {
                name: "Calculate Average",
                do: function() {
                    e("average")
                },
                class: "btn-outline-primary"
            }, {
                name: "Minimum",
                do: function() {
                    e("min")
                },
                class: "btn-outline-primary"
            }, {
                name: "Maximum",
                do: function() {
                    e("max")
                },
                class: "btn-outline-primary"
            }])
        }, (t = geojsonHelpers.getVerticiesNr(turf.featureCollection(o))) * a.length > gl.maxCoordinatesForPointsInsidePolygonsWithoutConfirmation ? confirm("Whooops", "You're trying to inject properties of " + a.length + " Points into polygon(s) with " + String(t) + " verticies. This may take a while. Do you want to procceed?").then(function() {
            e()
        }).catch(function() {}) : e()) : simpleAlert("Wrong selection", "Please select at least one Polygon and multiple Point Features. Note that the Points should have the same property structure to get cummulated properly.")
    }, g.osmApi = osmApi, g.addOsmSetToBroswer = function(a) {
        g.addGeoJSONtoBrowserPending(function(r) {
            return new Promise(function(t, e) {
                r({
                    percentage: 10
                }), osmApi.getRequestsetFromMainUiMap(a, function(e) {
                    r(e)
                }).then(function(e) {
                    t(e)
                }).catch(e)
            })
        })
    }, g.naturalEarthApi = naturalEarthApi, g.chooseNaturalEarthSetToAddToBrowser = function() {
        modalsControllerScope().actionoptions("Natural Earth Data", "Please choose a dataset.", naturalEarthApi.vectordatasets.filter(function(e) {
            return !e.hideInUI
        }).map(function(e) {
            return {
                name: e.name,
                do: function() {
                    g.addNaturalEarthSetToBroswer(e)
                },
                class: "btn-outline-primary"
            }
        }).concat([{
            name: "Visit Natural Earth Website",
            do: function() {
                window.cep.util.openURLInDefaultBrowser("http://naturalearthdata.com/")
            }
        }]))
    }, g.addNaturalEarthSetToBroswer = function(a) {
        g.addGeoJSONtoBrowserPending(function(r) {
            return new Promise(function(t, e) {
                r({
                    percentage: 10
                }), naturalEarthApi.getGeoJSONPromise(a, function(e) {
                    r(e)
                }).then(function(e) {
                    t(e)
                }).catch(e)
            })
        })
    }, g.downloadFeatureSets = [], g.downloadFeatureSets = g.downloadFeatureSets.concat(naturalEarthApi.vectordatasets.filter(function(e) {
        return !e.hideInUI
    }).map(function(e) {
        return {
            icon: "globe",
            name: e.name,
            subline: "Natural Earth global dataset",
            do: function() {
                g.addNaturalEarthSetToBroswer(e)
            }
        }
    })), g.downloadFeatureSets = g.downloadFeatureSets.concat(osmApi.requestsets.filter(function(e) {
        return !e.hideInUI
    }).map(function(e) {
        return {
            icon: "currentView",
            name: e.name,
            subline: "OpenStreetMap " + e.name + " for the Current View",
            do: function() {
                setTimeout(function() {
                    g.addOsmSetToBroswer(e)
                }, 300)
            }
        }
    })), g.downloadFeatureSets.push({
        icon: "currentView",
        name: "Current View Features",
        subline: "All OpenStreetMap Features for the Current View",
        do: function() {
            g.getCurrentViewFeatures()
        },
        show: function() {
            return licensingOptions.advancedData
        }
    }), baseControllerScope().downloadFeatureSets = g.downloadFeatureSets, g.addSelectedLabelFeaturesToBrowser = function() {
        g.addGeoJSONtoBrowserPending(function(e) {
            return new Promise(function(r, a) {
                e({
                    percentage: 10
                }), baseControllerScope().isMapcompWrapperSelected() ? hostInterfaceAE.getLabelFeatures(baseControllerScope().selectedMapcompWrapper, "selected").then(function(e) {
                    var t;
                    1 < e.length ? ((t = turf.featureCollection(e)).properties = {
                        name: baseControllerScope().selectedMapcompWrapper.comp.name + "Labels"
                    }, r(t)) : 1 == e.length ? r(e[0]) : a(new Error("Please select at least one Template Label Layer in your selected Mapcomps containing comp."))
                }).catch(a) : a(new Error("Please select a Mapcomp"))
            })
        })
    }, g.addSelectedShapeLayerFeaturesToBrowser = function() {
        g.addGeoJSONtoBrowserPending(function(e) {
            return new Promise(function(r, a) {
                e({
                    percentage: 10
                }), hostInterfaceAE.pickupFeaturesFromShapelayers({
                    bezierQuality: preferences.pickupShapeLayerFeaturesBezierQuality
                }).then(function(e) {
                    var t;
                    1 < e.length ? ((t = turf.featureCollection(e)).properties = {
                        name: "Freatures from Shape Layer"
                    }, r(t)) : 1 == e.length ? r(e[0]) : a(new Error("Please select at least one Shape Layer in a Mapcomps containing comp."))
                }).catch(a)
            })
        })
    }, g.addSelectedLayerFeaturesToBrowser = function() {
        g.addGeoJSONtoBrowserPending(function(e) {
            return new Promise(function(r, a) {
                e({
                    percentage: 10
                }), hostInterfaceAE.getFeaturesFromSelectedLayers({
                    bezierQuality: preferences.pickupShapeLayerFeaturesBezierQuality
                }).then(function(e) {
                    var t;
                    e.forEach(function(e) {
                        if (geojsonHelpers.isFeaturePolygon(e)) {
                            try {
                                e.properties.area_square_meters = turf.area(e), e.properties.area_square_miles = e.properties.area_square_meters / 2589988.1
                            } catch (e) {
                                glLogger.log("no area calculated", e)
                            }
                            if (geojsonHelpers.isFeatureSinglePolygon(e)) try {
                                e.properties.circumfence_km = geojsonHelpers.lineStringDistance(e.geometry.coordinates[0]), e.properties.circumfence_mi = e.properties.circumfence_km / 1.60934
                            } catch (e) {
                                glLogger.log("no circumfence calculated", e)
                            }
                        } else if (geojsonHelpers.isFeatureSingleLinestring(e)) try {
                            e.properties.distance_km = geojsonHelpers.lineStringDistance(e.geometry.coordinates), e.properties.distance_mi = e.properties.distance_km / 1.60934
                        } catch (e) {
                            glLogger.log("no distance calculated", e)
                        }
                    }), 1 < e.length ? ((t = turf.featureCollection(e)).properties = {
                        name: "Freatures from Layer"
                    }, r(t)) : 1 == e.length ? r(e[0]) : a(new Error("Please select at least one Shape or Label Layer in a Mapcomps containing comp."))
                }).catch(a)
            })
        })
    }, g.loadGeoJsonsInDir = function(e) {
        preferences.maxGeojsonFilesToLoadOnOpeningProject && getFilesInDirectory(path.dirname(e), /\.geojson$/, !0).splice(0, preferences.maxGeojsonFilesToLoadOnOpeningProject).filter(function(t) {
            return 0 === g.geojsons.filter(function(e) {
                return (e.properties || {}).GEOlayersSrcFile === t
            }).length
        }).forEach(function(e) {
            g.importGeoJsonFromFilePromise(e).then(function(e) {}).catch(function(e) {
                glLogger.log("Error importing file from project dir", e)
            })
        })
    }, g.getUniqueFirstLevelFeatureName = function(e) {
        return getUniqueName(g.geojsons.map(function(e) {
            return geojsonHelpers.getFeatureName(e)
        }), e, !0)
    }
}]);
var browserControllerScope = function() {
    return angular.element($("#browserController")).scope()
};
mainNgApp.controller("drawingOptionsController", ["$scope", function(a) {
    var e;
    a.safeApply = function(e) {
        var t = this.$root.$$phase;
        "$apply" == t || "$digest" == t ? e && "function" == typeof e && e() : this.$apply(e)
    }, a.getDashDescription = function(e) {
        return 0 === e ? "Not Dashed" : e < .3 ? "Large Dashes" : e < .6 ? "Medium Dashes" : e < .99 ? "Small Dashes" : "Dotted"
    }, a.dataTransformerFactory = drawingOptionHelpers.dataTransformerFactory, a.drawingOptionsToEdit = [], a.selectedDrawingOptionToEdit, a.normalizeDrawingOptionsData = drawingOptionHelpers.normalizeDrawingOptionsData, a.setDrawingOptionsToEditFromFile = function(e) {
        fileImport.require(["drawingOptionsSet", "colors"], !1, e).then(function(e) {
            var t;
            e.drawingOptionsSet ? t = e.drawingOptionsSet : e.colors && (t = drawingOptionHelpers.getDrawingOptionsSetFromColors(e.colors)), confirm("Override or Append", "Do you want to override your Shape Layer Styles with the imported ones or append then?", "Override", "Append").then(function() {
                a.applyDrawingOptionsToEdit(t || [], !0)
            }).catch(function() {
                a.applyDrawingOptionsToEdit(t || [])
            })
        }).catch(function(e) {
            simpleAlert("Shape Layer Styles can't be created", e && e.message)
        })
    }, a.exportDrawingOptionsToEdit = function() {
        fileExport.do(a.drawingOptionsToEdit, "Shape Layer Styles", "drawingOptionsSet").catch(glLogger.log)
    }, a.updateBorderValues = function() {
        e && clearTimeout(e), e = setTimeout(function() {
            a.safeApply(function() {
                a.drawingOptionsToEditThumbBorderValues = drawingOptionHelpers.getBorderValues(a.drawingOptionsToEdit)
            })
        }, 300)
    }, a.editDrawingOptions = function(e, t, r) {
        if (a.drawingOptionsToEdit = angular.copy(a.normalizeDrawingOptionsData(e)), a.drawingOptionsToEditThumbBorderValues = drawingOptionHelpers.getBorderValues(e), a.selectedDrawingOptionToEdit = getItemById(a.drawingOptionsToEdit, t) || a.drawingOptionsToEdit[0], r instanceof Object) a.addDrawingOption(r);
        else switch (r) {
            case "new":
                a.addDrawingOption()
        }
        return new Promise(function(e, t) {
            a.applyEditDrawingOptions = function() {
                e(angular.fromJson(angular.toJson(a.drawingOptionsToEdit)))
            }, a.cancelEditDrawingOptions = function() {
                t(new Error(gl.userCanceledTaskErrorMessage))
            }
        })
    }, a.drawingOptionsToEditThumbBorderValues = {}, a.applyDrawingOptionsToEdit = function(e, t) {
        e = angular.copy(a.normalizeDrawingOptionsData(e)), t && (e = drawingOptionHelpers.mergeDrawingOptions(a.drawingOptionsToEdit, e)), e.length && a.safeApply(function() {
            a.drawingOptionsToEdit = e, a.setSelectedDrawingOptionToEdit(e[0]), a.drawingOptionsToEditThumbBorderValues = drawingOptionHelpers.getBorderValues(e), baseControllerScope().updateTooltips(!0)
        })
    }, a.createDrawingOptionsSetFromMapcomp = function(e) {
        e.styleInterface && drawingOptionHelpers.getDrawingOptionsSetFromMapcomp(e).then(function(e) {
            confirm("Override or Append", "Do you want to override your Shape Layer Styles with the fresh ones or append then?", "Override", "Append").then(function() {
                a.applyDrawingOptionsToEdit(e || [], !0)
            }).catch(function() {
                a.applyDrawingOptionsToEdit(e || [])
            })
        }).catch(function(e) {
            simpleAlert("Can't create Shape Layer Styles", e & e.message || "unknown error")
        })
    }, a.updateSelectedDrawingOptionToEdit = function() {
        a.selectedDrawingOptionToEdit = getItemById(a.drawingOptionsToEdit, a.selectedDrawingOptionToEdit.id) || a.drawingOptionsToEdit[0]
    }, a.setSelectedDrawingOptionToEdit = function(e) {
        a.selectedDrawingOptionToEdit = e
    }, a.addStop = function(e) {
        var t, r, a = angular.copy(e[e.length - 1]);
        1 < e.length ? (r = parseFloat(e[e.length - 2].inV), t = parseFloat(e[e.length - 1].inV), !r && 0 !== r || !t && 0 !== t || (a.inV = t + t - r)) : !(r = parseFloat(a.inV)) && 0 !== r || (a.inV = r + 1), e.push(a)
    }, a.toggleDataTransformer = function(e) {
        a.selectedDrawingOptionToEdit.dataTransformers || (a.selectedDrawingOptionToEdit.dataTransformers = {}), a.selectedDrawingOptionToEdit.dataTransformers[e] ? a.selectedDrawingOptionToEdit.dataTransformers[e].active = !a.selectedDrawingOptionToEdit.dataTransformers[e].active : drawingOptionHelpers.addDataTransformer(a.selectedDrawingOptionToEdit, e, "", "0", "100"), a.selectedDrawingOptionToEdit.dataTransformers[e].active ? a.dataTransformerDeactivationNoticesDisplay[e] = !1 : a.showDataTransformerDeactivationNotice(e)
    }, a.dataTransformerDeactivationNoticesDisplay = {}, a.showDataTransformerDeactivationNotice = function(e) {
        a.dataTransformerDeactivationNoticesDisplay[e] = !0, setTimeout(function() {
            a.safeApply(function() {
                a.dataTransformerDeactivationNoticesDisplay[e] = !1
            })
        }, 2e3)
    }, a.getNewDrawingOptionsId = function() {
        var t = 2;
        return a.drawingOptionsToEdit.forEach(function(e) {
            e.id || (e.id = 1), t = Math.max(t, e.id + 1)
        }), t
    }, a.addDrawingOption = function(e, t) {
        e ? (e = angular.copy(e)).name = getUniqueName(a.drawingOptionsToEdit.map(function(e) {
            return e.name
        }), e.name, !0) : (e = angular.copy(defaultDrawingOptions[0])).name = "new Style", e.id = a.getNewDrawingOptionsId(), void 0 === t ? a.drawingOptionsToEdit.push(e) : a.drawingOptionsToEdit.splice(t, 0, e), a.selectedDrawingOptionToEdit = e, a.drawingOptionsToEditThumbBorderValues = drawingOptionHelpers.getBorderValues(a.drawingOptionsToEdit), a.showDropdown = !1, baseControllerScope().updateTooltips(!0)
    }, a.duplicateDrawingOption = function(e) {
        var t = a.drawingOptionsToEdit.map(function(e) {
            return e.id
        }).indexOf(e.id) + 1;
        a.addDrawingOption(e, t)
    }, a.newDrawingOptionPickedFromLayer = function() {
        hostInterfaceAE.pickupStylesFromShapelayers().then(function(e) {
            a.safeApply(function() {
                e.forEach(function(e) {
                    a.addDrawingOption(e)
                })
            })
        }).catch(simpleAlert)
    }, a.removeDrawingOption = function(e) {
        if (1 < a.drawingOptionsToEdit.length)
            for (var t = 0; t < a.drawingOptionsToEdit.length; t++)
                if (a.drawingOptionsToEdit[t].id == e.id) {
                    a.drawingOptionsToEdit.splice(t, 1), a.selectedDrawingOptionToEdit = a.drawingOptionsToEdit[Math.min(t, a.drawingOptionsToEdit.length - 1)];
                    break
                }
    }
}]);
var drawingOptionsControllerScope = function() {
        return angular.element($("#drawingOptionsController")).scope()
    },
    userHints = function() {
        function o(e, t) {
            return !!preferences.allowHints && simpleAlertOnce(e, t, !0)
        }

        function n(e) {
            if (preferences.allowHints) {
                var r = !1,
                    a = l[e];
                return s = 0, (i = a) && a.messages.forEach(function(e, t) {
                    r || (r = o(a.title, e)) && (s = t + 1)
                }), r
            }
            return !1
        }
        var i, s, l = {
            afterCreatingMapcomp: {
                title: "Mapcomp Hint",
                messages: ["Great you created a Mapcomp. You can access all Mapcomps of your project via the list icon button top left of the panel. There you can also create new ones, duplicate or remove existing ones and open the settings for all or your Mapcomps.", "Navigate the Mapcomp by dragging and zooming the preview map.", "Start animating your Mapcomp clicking the little keyframe icon bottom left of the preview map.", "You can unlink your selected Mapcomp from the preview map by toggeling the chain icon bottom left of the preview map.", "Once your animation is done hit 'Finalize' top right of the panel. This will render the map in final quality, blend zoomlevels and animate labels."]
            },
            afterKeyframingView: {
                title: "View Keyframed Hint",
                messages: ["Have a look at your Mapcomp layer in the timeline. You'll notice it's effect controls got keyframed. Drag the Current Time Indicator a bit ahead and drag or zoom the preview map to create an animation.", "You can also animate your Mapcomp's view from the Browser. select a Feature and click the little frame icon bottom left."]
            },
            afterDrawing: {
                title: "Shape Layer Hint",
                messages: ["Note that the detail of your feature geometry depends on the zoom. Zoom in further before you draw the feature for more detail. You can change this with the 'Simplify Geometry' option to draw in full detail. Find it clicking the 'Shape Layer Style Selector' in the toolbar. This can slow down After Effects.", "Each stroke can have an expression applied to appear to have the same width at each zoom or it can scale with your map. You can change this with the 'Auto Stroke Width' option. Find it clicking the 'Shape Layer Style Selector' in the toolbar.", "You can draw features inside your Mapcomp instead of the containing comp. Do so by checking the 'Inside Mapcomp' option. Find it clicking the 'Shape Layer Style Selector' in the toolbar.", "You can swap shape layer styles of already drawn features or other shape layers by selecting them and clicking 'Swap Layer's Style'. Find it clicking the 'Shape Layer Style Selector' in the toolbar."]
            },
            afterDrawingOffsetTime: {
                title: "Offset Time Hint",
                messages: ["Do you know that the time offset can be data-driven? Open the feature properties of the feature collection that your features are inside and set up a Property in the 'Feature Timing by' dropdown. Then draw again with time offset."]
            },
            afterPinningLayer: {
                title: "Pinned Layer Hint",
                messages: ["Check out the effect controls of the pinned layer. You can offset the geographical position or let it rotate and scale with the map. It needs to be set as a 3D layer in After Effects.", "You can also simply parent layers to your Mapcomp's Anchor layer to snap them to the map.", "Note that you can unpin layers by selecting them and hit the pin icon in the toolbar."]
            },
            afterPinningLayerMoving: {
                title: "Animated Pinned Layer Hint",
                messages: ["You can change the duration of your pinned layer animation by selecting all keyframes in the timeline and drag the last one holding ALT/OPT.", "The default duration of your animation can be set in the preferences. Find them in the flyout or context menu of the panel."]
            },
            afterAddingLabel: {
                title: "Label Hint",
                messages: ["If the created label layer is 3D depends on the 3D setting of the 'Label Anchor Point' layer in the label template.", "Check out the effect controls of the label layer. You can offset the geographical position or let it rotate and scale with the map. It needs to be set as a 3D layer in After Effects.", "You can swap label templates of already labeled features by selecting them and clicking 'Swap Template'. Find it clicking the 'Label Template Selector' in the toolbar."]
            },
            afterAddingLabelMoving: {
                title: "Animated Label Hint",
                messages: ["You can change the duration of your label animation by selecting all keyframes in the timeline and drag the last one holding ALT/OPT.", "The default duration of your animation can be set in the preferences. Find them in the flyout or context menu of the Panel."]
            },
            afterAddingLabelOffsetTime: {
                title: "Offset Time Hint",
                messages: ["Do you know that the time offset can be data-driven? Open the Feature Properties of the feature collection that your features are inside and set up a Property in the 'Feature Timing by' dropdown. Afterwards add the labels again with time offset."]
            },
            afterAnimateView: {
                title: "Animated View Hint",
                messages: ["Note that the detail of your view animation depends on the zoom. Zoom in further before you create the animation to follow the feature path with more detail. You can switch off the smoothing with the 'Smoothen View Animations' option in preferences.", "If you select two or more features, you can animate your view between those locations.", "You can change the duration of your view animation by selecting all keyframes in the timeline and drag the last one holding ALT/OPT.", "The default duration of your animation can be set in the preferences. Find them in the flyout or context menu of the Panel."]
            },
            afterAnimateViewBetween: {
                title: "Animated View Hint",
                messages: ["If you select a polygon or line feature you can animate your view along it.", "You can change the duration of your view animation by selecting all keyframes in the timeline and drag the last one holding ALT/OPT.", "The default duration of your animation can be set in the preferences. Find them in the flyout or context menu of the Panel."]
            },
            afterAnimateViewTo: {
                title: "Animated View Hint",
                messages: ["If you select two or more features you can also create an animation between them.", "You can change the duration of your view animation by selecting all keyframes in the timeline and drag the last one holding ALT/OPT.", "The default duration of your animation can be set in the preferences. Find them in the flyout or context menu of the panel."]
            },
            afterToolbarPin: {
                title: "Pinned Layer Hint",
                messages: ["You can also parent any 3D layer in your containing Comp to the Mapcomp's anchor layer. This will position, scale, and rotate them with the map.", "Note that you can unpin layers by selecting them and hit the pin icon again."]
            },
            afterCreatingWaterMask: {
                title: "Water Mask Mapcomp Hint",
                messages: ["An effect 'Water Mask' has been created on your Mapcomp that sets its alpha matte to the Water Mask Mapcomp. You can simply copy this effect to other layers if you want them to be cropped to land or water."]
            },
            afterCreating3dLandscape: {
                title: "3D Landscape Hint",
                messages: ["It might be easier to get started if you check out our 3D landscape sample project. Find it in the Projects panel that can be accessed from the flyout or context menu.", "You changed the location of the 3D landscape and you end up with a blank screen? Most of the times this is because the landscape is displaced so much that it is behind the map camera. Zoom out of your map until you see it again. You can also decrease the z-position of the 'CAMERA ELEVATION' layer.", "Note that bearing and pitch can't be controlled from the GEOlayers Panel. Use the camera rig instead.", "Features should be drawn to the '01 Texture' Mapcomp. It is set as 'Preferred for Drawing'. So if you select any Mapcomp within a linked group you will automatically draw features to the preferred one. You can see and change this in the Mapcomp list.", "There is a layer 'Water Level' in the '02 Height' Mapcomp. You can disable it to also display bathymetry.", "Change the look of your landscape by changing the '01 Texture' Mapcomp imagery. Open the Mapcomp list and click the 'Settings' icon that appears as you hover over the Mapcomp.", "You can change the 3D landscape displacement by changing the 'Elevation' effect on the same layer as the 3D plugin is applied to.", "Labels on the 3D landscape should be added to the '00 Controller' Mapcomp. It is set as 'Preferred for Template Labels'. So if you select any Mapcomp within a linked group you will automatically label features on the preferred one. You can see and change this in the Mapcomp list.", "Labels on the 3D landscape should be added to the '00 Controller' Mapcomp. Note that you'll need to adjust the elevation of your label with the third value of the 'Latitude Longitude Height' effect control according to the displacement of your 3D landscape."]
            },
            afterCreatingArrow: {
                title: "Arrow Hint",
                messages: ["You created an Awesome Arrow. Use the Pen tool to draw a line that the arrow will follow.", "Check out the arrow's effect controls. You'll find settings to style and control it there.", "Note that the initial color of the error corresponds with your selected shape layer style.", "The arrow width will be scaled against your zoom if 'Auto Stroke Width' is checked in the Shape Layer drawing options. Just like you would draw a feature with a stroke."]
            },
            afterRunningJsxFile: {
                title: "Script Hint",
                messages: ["You can hold ALT/OPT clicking a script to show its description.", "You can hold CTRL/CMD clicking a script to reveal the file on your computer.", "Some scripts have options that you can change. Hold CTRL/CMD clicking a script to reveal it on your computer and open it in a text editor."]
            }
        };
        return {
            show: function(e) {
                if (preferences.allowHints) {
                    var t = !1,
                        r = 0,
                        a = l[e];
                    if (a) {
                        for (i = a, s = 0; !t && r < 100;) r++, t = o(a.title, a.messages[Math.round(Math.random() * (a.messages.length - 1))]);
                        if (!t) return n(e)
                    }
                    return t
                }
                return !1
            },
            showSorted: n,
            shuffleThroughActive: function() {
                s > i.messages.length - 1 && (s = 0), simpleAlert(i.title, i.messages[s], !0), s++
            },
            isShuffleable: function() {
                return 1 < i.messages.length
            }
        }
    }(),
    contextMenueXmlStr = '<Menu><MenuItem Id="menuItemProjects" Label="Projects" Enabled="true" Checked="false"/><MenuItem Id="menuItemPrefs" Label="Preferences" Enabled="true" Checked="false"/><MenuItem Id="menuItemHelp" Label="Help" Enabled="true" Checked="false"/></Menu>';

function init() {
    glLogger.log("user agent", navigator.userAgent), glLogger.log("running on OS", csInterface.getOSInformation()), baseControllerScope().customStyleInterfaces.length || baseControllerScope().loadCustomStyleInterfaces(), baseControllerScope().aeprojectChanged(), mapboxGlTileRenderer.setRendererReadyToRender(), 15 <= parseFloat(gl.hostVersion) && (mapboxGlTileRenderer.setRenderDefaultTileSizes(!1), fileImport.fileExtensionsByRequireType.colors.push("ase")), csInterface.registerKeyEventsInterest(keyCodes.getUsedKeyCodesRegisterStr()), $(".dropdown-menu .keep-open").on("click", function(e) {
        e.stopPropagation()
    }), $(document.body).on("dragover", function(e) {
        e.preventDefault()
    }), $(document.body).on("drop", function(e) {
        e.preventDefault();
        var t = baseControllerScope().windowLayoutState.dropCallback;
        t && t(e)
    }), $(document.body).keyup(function(e) {
        var t = !1;
        if (modalsControllerScope().isAnyModalOpen()) {
            var r = modalsControllerScope().getActiveOpenModal().attr("id"),
                a = modalsControllerScope().keyCallbacks;
            if (a[r]) switch (e.key) {
                case "Enter":
                    a[r].enterKeyCallback && (a[r].enterKeyCallback(e), t = !0);
                    break;
                case "Delete":
                case "Backspace":
                    a[r].deleteKeyCallback && (a[r].deleteKeyCallback(e), t = !0);
                    break;
                case "Escape":
                    a[r].escapeKeyCallback && (a[r].escapeKeyCallback(e), t = !0)
            }
        } else {
            var o = baseControllerScope().windowLayoutState;
            switch (e.key) {
                case "Enter":
                    o.enterKeyCallback && (o.enterKeyCallback(e), t = !0);
                    break;
                case "Delete":
                case "Backspace":
                    o.deleteKeyCallback && (o.deleteKeyCallback(e), t = !0);
                    break;
                case "Escape":
                    o.escapeKeyCallback && (o.escapeKeyCallback(e), t = !0)
            }
            t || o.keyCallback && (o.keyCallback(e), t = !0)
        }
        t && (e.preventDefault(), e.handled = !0)
    }), window.addEventListener("focus", function(e) {
        var t = baseControllerScope();
        t.isMapcompWrapperSelected() ? (mapcompNavControllerScope().updateUiMapFromSelectedMapcomp(), hostInterfaceAE.run("getActiveComp").then(function(e) {
            t.isMapcompWrapperSelected() && t.selectedMapcompWrapper.comp.id !== e.id && t.selectedMapcompWrapper.containingComp.id !== e.id && t.highlightSelectedMapcomp()
        }).catch(function() {})) : t.updateMapcompWrappers()
    }), mainUiMapHelpers.resetStyle(), baseControllerScope().watchPreferencesActive = !0, setTimeout(function() {
        preferences.showProjectsOnLaunch ? baseControllerScope().setWindowLayoutState("projects") : baseControllerScope().setWindowLayoutState("default")
    }, 1e3), baseControllerScope().initReady = !0, aespwrapper.aesp.analytics.event("startup", {
        status: "success",
        time: parseInt(((new Date).getTime() - gl.launchTime) / 1e3)
    })
}
csInterface.setContextMenu(contextMenueXmlStr, function(e) {
    "menuItemProjects" == e && (baseControllerScope().windowLayoutState.suppressFlyoutMenueLayoutStateChanges || baseControllerScope().setWindowLayoutState("projects")), "menuItemPrefs" == e && (baseControllerScope().windowLayoutState.suppressFlyoutMenueLayoutStateChanges || baseControllerScope().editPreferences()), "menuItemHelp" == e && csInterface.requestOpenExtension("com.markusbergelt.geolayers3.help", "")
}), getDirFiles(gl.basePath + "support_files" + path.sep + "defaultStyleInterfaces", !0).forEach(function(e) {
    var t = void 0;
    try {
        t = fs.readJsonSync(e)
    } catch (e) {}
    if (t && "styleInterface" == t.GL3jsonType) {
        for (; getItemById(defaultStyleInterfaces, t.id);) mapStyler.refreshStyleInterfaceId(t);
        defaultStyleInterfaces.push(t), ("wmsk" == t.id || -1 < e.toUpperCase().indexOf("WATER_MASK.JSON")) && (defaultStyleInterfaceIndicies.waterMask = defaultStyleInterfaces.length - 1), ("wmskNe" == t.id || -1 < e.toUpperCase().indexOf("WATER_MASK_NE.JSON")) && (defaultStyleInterfaceIndicies.waterMaskNe = defaultStyleInterfaces.length - 1), ("default" == t.id || -1 < e.toUpperCase().indexOf("DEFAULT.JSON")) && (defaultStyleInterfaceIndicies.default = defaultStyleInterfaces.length - 1)
    }
});
var preInit = function() {
    gl.launchTime = (new Date).getTime(), themeManager.init(), $("#baseController").removeClass("displaynone"), baseControllerScope().setWindowLayoutStateBusy("starting...", "init host", 0);
    var r;
    r = null, Promise.all([aespwrapper.init(), baseControllerScope().loadPreferences()]).then(function(e) {
        return preferences.preloadSearchFeatures && activeOnlineSearchApis().getFeaturesByAddress(void 0, "Germany").catch(glLogger.log), browserControllerScope().loadDefaultFeatures(), baseControllerScope().setWindowLayoutStateBusy("starting...", "Authorizing", 50), r = setTimeout(function() {
            baseControllerScope().setWindowLayoutStateBusy("starting...", "Authorizing", 70)
        }, 1e3), baseControllerScope().isTrial = licensingOptions.isTrial = e[0].isTrial, Promise.all([hostInterfaceAE.run("initEngine", {
            gl: extendObj(gl, {
                customDefaultLabelTemplatesPath: preferences.customDefaultLabelTemplatesPath,
                useCustomDefaultLabels: preferences.useCustomDefaultLabels,
                allwaysPurgeUndoCache: preferences.allwaysPurgeUndoCache
            })
        }), createUserDirectory(), loadAdditionalMapcompLabelNameSubstitutions(), preferences.checkForMapdataSubscription ? new Promise(function(e, t) {
            subscription.init().then(e).catch(e)
        }) : (baseControllerScope().setSubscriptionData(null), Promise.resolve(!0))])
    }).then(function(e) {
        r && clearTimeout(r);
        var t = e[0];
        licensingOptions.advancedData = !0;
        baseControllerScope().setWindowLayoutStateBusy("starting...", licensingOptions.advancedData ? "MapTiler Data licensed" : "No Data licensed", 100, licensingOptions.advancedData ? 1 : 2), extendObj(gl, t), init()
    }).catch(function(e) {
        glLogger.error("Init", e), r && clearTimeout(r), baseControllerScope().setWindowLayoutStateBusy(e && e.message || "unknown error", "", 0, 2)
    })
};
$(document).ready(preInit);