import { TrafficImageSample } from '../types';

import img1 from '../assets/images/traffic_scene_1_1785682260483.jpg';
import img2 from '../assets/images/traffic_scene_2_1785682273489.jpg';
import img3 from '../assets/images/traffic_scene_3_1785682316151.jpg';
import img4 from '../assets/images/traffic_scene_4_1785682337923.jpg';

export const SAMPLE_TRAFFIC_IMAGES: TrafficImageSample[] = [
  {
    id: 'scene-1',
    title: 'Central Avenue Signal',
    url: img1,
    location: 'Main St & 5th Ave',
    timeOfDay: 'Daylight',
    weather: 'Clear',
    description: 'Busy urban intersection with multiple vehicles stopped at red light and pedestrians crossing.',
    detections: [
      {
        id: 'det-1',
        type: 'car',
        color: 'blue',
        isBlueCar: true,
        box: { x: 52, y: 52, width: 26, height: 28 },
        confidence: 0.96,
        label: 'Blue Sedan',
        rgbColor: [30, 90, 210],
        colorScore: { blueScore: 0.97, otherScore: 0.03 }
      },
      {
        id: 'det-2',
        type: 'car',
        color: 'red',
        isBlueCar: false,
        box: { x: 26, y: 56, width: 23, height: 24 },
        confidence: 0.94,
        label: 'Red Sports Car',
        rgbColor: [220, 38, 38],
        colorScore: { blueScore: 0.04, otherScore: 0.96 }
      },
      {
        id: 'det-3',
        type: 'car',
        color: 'white',
        isBlueCar: false,
        box: { x: 5, y: 50, width: 20, height: 26 },
        confidence: 0.92,
        label: 'White SUV',
        rgbColor: [240, 240, 245],
        colorScore: { blueScore: 0.08, otherScore: 0.92 }
      },
      {
        id: 'det-4',
        type: 'person',
        box: { x: 80, y: 54, width: 5, height: 16 },
        confidence: 0.91,
        label: 'Pedestrian #1'
      },
      {
        id: 'det-5',
        type: 'person',
        box: { x: 87, y: 55, width: 5, height: 16 },
        confidence: 0.89,
        label: 'Pedestrian #2'
      },
      {
        id: 'det-6',
        type: 'person',
        box: { x: 93, y: 56, width: 5, height: 15 },
        confidence: 0.88,
        label: 'Pedestrian #3'
      }
    ]
  },
  {
    id: 'scene-2',
    title: 'Westside Junction',
    url: img2,
    location: 'Westway & Commerce Blvd',
    timeOfDay: 'Afternoon',
    weather: 'Sunny',
    description: 'Traffic signal with a blue hatchback turning left and waiting pedestrians.',
    detections: [
      {
        id: 'det-21',
        type: 'car',
        color: 'blue',
        isBlueCar: true,
        box: { x: 18, y: 48, width: 28, height: 32 },
        confidence: 0.97,
        label: 'Blue Compact Hatchback',
        rgbColor: [25, 110, 230],
        colorScore: { blueScore: 0.98, otherScore: 0.02 }
      },
      {
        id: 'det-22',
        type: 'car',
        color: 'black',
        isBlueCar: false,
        box: { x: 48, y: 50, width: 25, height: 29 },
        confidence: 0.95,
        label: 'Black Luxury Sedan',
        rgbColor: [30, 30, 35],
        colorScore: { blueScore: 0.05, otherScore: 0.95 }
      },
      {
        id: 'det-23',
        type: 'car',
        color: 'yellow',
        isBlueCar: false,
        box: { x: 74, y: 54, width: 22, height: 26 },
        confidence: 0.93,
        label: 'Yellow Taxi',
        rgbColor: [234, 179, 8],
        colorScore: { blueScore: 0.02, otherScore: 0.98 }
      },
      {
        id: 'det-24',
        type: 'person',
        box: { x: 8, y: 52, width: 6, height: 18 },
        confidence: 0.93,
        label: 'Pedestrian #1'
      },
      {
        id: 'det-25',
        type: 'person',
        box: { x: 14, y: 53, width: 5, height: 17 },
        confidence: 0.87,
        label: 'Pedestrian #2'
      }
    ]
  },
  {
    id: 'scene-3',
    title: 'Metro Expressway Light',
    url: img3,
    location: 'Metro Blvd & Park St',
    timeOfDay: 'Midday',
    weather: 'Clear',
    description: 'High traffic density at red light including blue SUV and crosswalk pedestrians.',
    detections: [
      {
        id: 'det-31',
        type: 'car',
        color: 'blue',
        isBlueCar: true,
        box: { x: 38, y: 46, width: 27, height: 32 },
        confidence: 0.98,
        label: 'Blue SUV',
        rgbColor: [14, 116, 144],
        colorScore: { blueScore: 0.96, otherScore: 0.04 }
      },
      {
        id: 'det-32',
        type: 'car',
        color: 'silver',
        isBlueCar: false,
        box: { x: 10, y: 48, width: 24, height: 28 },
        confidence: 0.91,
        label: 'Silver Crossover',
        rgbColor: [180, 185, 195],
        colorScore: { blueScore: 0.12, otherScore: 0.88 }
      },
      {
        id: 'det-33',
        type: 'car',
        color: 'red',
        isBlueCar: false,
        box: { x: 68, y: 50, width: 24, height: 28 },
        confidence: 0.94,
        label: 'Red Sedan',
        rgbColor: [225, 29, 72],
        colorScore: { blueScore: 0.03, otherScore: 0.97 }
      },
      {
        id: 'det-34',
        type: 'person',
        box: { x: 72, y: 42, width: 4, height: 14 },
        confidence: 0.90,
        label: 'Pedestrian #1'
      },
      {
        id: 'det-35',
        type: 'person',
        box: { x: 77, y: 43, width: 4, height: 14 },
        confidence: 0.89,
        label: 'Pedestrian #2'
      },
      {
        id: 'det-36',
        type: 'person',
        box: { x: 82, y: 44, width: 4, height: 14 },
        confidence: 0.86,
        label: 'Pedestrian #3'
      },
      {
        id: 'det-37',
        type: 'person',
        box: { x: 87, y: 45, width: 4, height: 14 },
        confidence: 0.85,
        label: 'Pedestrian #4'
      }
    ]
  },
  {
    id: 'scene-4',
    title: 'Northside Overhead Crossing',
    url: img4,
    location: 'North Ring Road & Signal 12',
    timeOfDay: 'Overcast',
    weather: 'Light Rain',
    description: 'Overhead perspective of traffic signal with blue vehicle and pedestrian with umbrella.',
    detections: [
      {
        id: 'det-41',
        type: 'car',
        color: 'silver',
        isBlueCar: false,
        box: { x: 0, y: 16, width: 22, height: 32 },
        confidence: 0.96,
        label: 'Silver Crossover',
        rgbColor: [160, 165, 170],
        colorScore: { blueScore: 0.08, otherScore: 0.92 }
      },
      {
        id: 'det-42',
        type: 'car',
        color: 'white',
        isBlueCar: false,
        box: { x: 92, y: 4, width: 8, height: 18 },
        confidence: 0.94,
        label: 'White SUV',
        rgbColor: [240, 240, 245],
        colorScore: { blueScore: 0.05, otherScore: 0.95 }
      },
      {
        id: 'det-43',
        type: 'car',
        color: 'black',
        isBlueCar: false,
        box: { x: 2, y: 76, width: 96, height: 24 },
        confidence: 0.95,
        label: 'Dark Gray Roof Sedan',
        rgbColor: [45, 50, 55],
        colorScore: { blueScore: 0.09, otherScore: 0.91 }
      }
    ]
  }
];
