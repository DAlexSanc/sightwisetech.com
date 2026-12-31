/* Camera sensors and the Computar models used by the lens finder, the guide and the rugged lens page. Loads after site.js. */

/* common camera sensors: width and height in mm, pixels across, diagonal in mm */
const SENSORS = {
  '1/2.9': [4.97, 3.73, 1440, 6.2], '1/1.8': [7.07, 5.3, 2048, 8.9], '2/3': [8.45, 7.07, 2448, 11], '1/1.1': [11.31, 8.24, 4128, 14],
  '1': [13.19, 8.81, 5496, 15.9], '1.1': [14.19, 10.38, 4112, 17.6], '1.2': [14.6, 12.63, 5328, 19.3],
};
/* From our Computar price list, checked against the maker's data sheets. Each series: how it is used, picture circle in mm, megapixels, format,
   then its models as [name, focal length in mm, closest distance in mm]. Smallest circle first. */
const SERIES = [
  ['hand', 11, 6, '2/3', [['M0528-MPW3', 5, 100], ['M0828-MPW3', 8, 100], ['M1228-MPW3', 12, 100], ['M1628-MPW3', 16, 250], ['M2528-MPW3', 25, 200], ['M3528-MPW3', 35, 250], ['M5028-MPW3', 50, 300], ['M7528-MPW3', 75, 400]]],
  ['hand', 16, 20, '1', [['V0826-MPZ', 8, 100], ['V1226-MPZ', 12, 100], ['V1624-MPZ', 16, 100], ['V2520-MPZ', 25, 150], ['V3522-MPZ', 35, 200], ['V5024-MPZ', 50, 200], ['V7531-MPZ', 75, 250]]],
  ['hand', 17.6, 24, '1.1', [['V0828-MPY2', 8, 200], ['V1228-MPY2', 12, 300], ['V1628-MPY2', 16, 300], ['V2528-MPY', 25, 300], ['V3528-MPY', 35, 300], ['V5028-MPY', 50, 500]]],
  ['hand', 22, 50, '1.4', [['F1228-MPT', 12, 150], ['F1628-MPT', 16, 150], ['F2524-MPT', 25, 150], ['F3526-MPT', 35, 150], ['F5026-MPT', 50, 250]]],
  ['shake', 11, 16, '2/3', [['M0828-MPX', 8, 100], ['M1228-MPX', 12, 100], ['M1628-MPX', 16, 100], ['M2528-MPX', 25, 100], ['M3528-MPX', 35, 150], ['M5028-MPX', 50, 200], ['M7538-MPX', 75, 250]]],
  ['shake', 16, 20, '1', [['V0826-MPZ-R', 8, 100], ['V1226-MPZ-R', 12, 100], ['V1624-MPZ-R', 16, 100], ['V2526-MPZ-R', 25, 150], ['V3522-MPZ-R', 35, 200], ['V5024-MPZ-R', 50, 200], ['V7531-MPZ-R', 75, 250]]],
  ['usb', 14, 12, '1/1.1', [['DL0828UC-MPY', 8, 100], ['DL1224UC-MPY', 12, 100], ['DL1623UC-MPY', 16, 110], ['DL2523UC-MPY', 25, 120], ['DL3525UC-MPY', 35, 160], ['DL5028UC-MPY', 50, 200]]],
  ['usb', 16, 20, '1', [['VL0826U-MPZ', 8, 100], ['VL1226U-MPZ', 12, 100], ['VL1624U-MPZ', 16, 100], ['VL2520U-MPZ', 25, 150], ['VL3522U-MPZ', 35, 200], ['VL5024U-MPZ', 50, 200], ['VL7531U-MPZ', 75, 250]]],
];
/* megapixels a camera with that sensor often has */
const MP = { '1/2.9': 1.6, '1/1.8': 3.2, '2/3': 5, '1/1.1': 12, '1': 20, '1.1': 12, '1.2': 24 };
