export type CarColor = 'blue' | 'red' | 'white' | 'black' | 'silver' | 'yellow' | 'green' | 'other';

export type ObjectType = 'car' | 'person';

export interface BoundingBox {
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
  width: number; // percentage (0-100)
  height: number; // percentage (0-100)
}

export interface DetectionObject {
  id: string;
  type: ObjectType;
  color?: CarColor;
  isBlueCar?: boolean;
  box: BoundingBox;
  confidence: number;
  label: string;
  rgbColor?: [number, number, number];
  colorScore?: {
    blueScore: number;
    otherScore: number;
  };
}

export interface TrafficImageSample {
  id: string;
  title: string;
  url: string;
  location: string;
  timeOfDay: string;
  weather: string;
  detections: DetectionObject[];
  description: string;
}

export interface ModelTrainingConfig {
  epochs: number;
  learningRate: number;
  batchSize: number;
  optimizer: 'adam' | 'sgd';
  backbone: 'CustomConvNet-5';
  inputResolution: number; // e.g., 224
}

export interface EpochLog {
  epoch: number;
  totalLoss: number;
  colorLoss: number;
  boxLoss: number;
  accuracy: number;
  valAccuracy: number;
}

export interface CustomLayerSpec {
  name: string;
  type: string;
  inputShape: string;
  outputShape: string;
  params: number;
  activation: string;
}
