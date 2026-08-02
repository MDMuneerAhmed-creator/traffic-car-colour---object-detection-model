import React, { useState } from 'react';
import { Copy, Check, Code, FileText, BookOpen, Terminal } from 'lucide-react';

const PYTORCH_MODEL_CODE = `import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as T
from PIL import Image
import os

# ==============================================================================
# 1. Custom Architecture: CustomTrafficNet
# Built from scratch with 3 Convolutional blocks, Spatial Color Pooling,
# Bounding Box Regressor Head, Objectness Head, and Color Classification Head.
# ==============================================================================

class CustomTrafficNet(nn.Module):
    def __init__(self, num_color_classes=2):
        super(CustomTrafficNet, self).__init__()
        
        # Block 1: Feature Extraction
        self.conv1 = nn.Conv2d(3, 32, kernel_size=3, stride=1, padding=1)
        self.bn1 = nn.BatchNorm2d(32)
        
        # Block 2: Downsampling & Depth Expansion
        self.conv2 = nn.Conv2d(32, 64, kernel_size=3, stride=1, padding=1)
        self.bn2 = nn.BatchNorm2d(64)
        
        # Block 3: Deep Feature Map Extraction
        self.conv3 = nn.Conv2d(64, 128, kernel_size=3, stride=1, padding=1)
        self.bn3 = nn.BatchNorm2d(128)
        
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        
        # Spatial Color Feature Pooling
        self.spatial_color_pool = nn.AdaptiveAvgPool2d((7, 7))
        
        # FC Backbone Dense Layer
        self.fc_dense = nn.Linear(128 * 7 * 7, 256)
        self.dropout = nn.Dropout(0.3)
        
        # Head 1: Bounding Box Regressor (x, y, width, height)
        self.head_bbox = nn.Linear(256, 4)
        
        # Head 2: Objectness / Pedestrian Head (0: Background, 1: Car, 2: Person)
        self.head_object = nn.Linear(256, 3)
        
        # Head 3: Car Colour Classifier (0: Blue Car [Red Box Rule], 1: Other Colour Car [Blue Box Rule])
        self.head_color = nn.Linear(256, num_color_classes)

    def forward(self, x):
        # x shape: [B, 3, 224, 224]
        x = self.pool(F.relu(self.bn1(self.conv1(x))))  # [B, 32, 112, 112]
        x = self.pool(F.relu(self.bn2(self.conv2(x))))  # [B, 64, 56, 56]
        x = self.pool(F.relu(self.bn3(self.conv3(x))))  # [B, 128, 28, 28]
        
        # Spatial pooling for color & object features
        feat = self.spatial_color_pool(x)                # [B, 128, 7, 7]
        feat = feat.view(feat.size(0), -1)              # [B, 6272]
        
        dense = self.dropout(F.relu(self.fc_dense(feat))) # [B, 256]
        
        # Predictions
        bbox_pred = torch.sigmoid(self.head_bbox(dense)) # Normalized [0, 1] coords
        object_pred = self.head_object(dense)            # Raw logits for object class
        color_pred = self.head_color(dense)              # Raw logits for Blue vs Other
        
        return bbox_pred, object_pred, color_pred


# ==============================================================================
# 2. Custom Dataset Loader for Traffic Signal Images & Bounding Boxes
# ==============================================================================

class TrafficDataset(Dataset):
    def __init__(self, image_paths, annotations, transform=None):
        self.image_paths = image_paths
        self.annotations = annotations
        self.transform = transform or T.Compose([
            T.Resize((224, 224)),
            T.ToTensor(),
            T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

    def __len__(self):
        return len(self.image_paths)

    def __getitem__(self, idx):
        img = Image.open(self.image_paths[idx]).convert('RGB')
        ann = self.annotations[idx]
        
        if self.transform:
            img_tensor = self.transform(img)
            
        bbox_target = torch.tensor(ann['bbox'], dtype=torch.float32)     # [x, y, w, h]
        object_target = torch.tensor(ann['object_class'], dtype=torch.long) # 1: Car, 2: Person
        color_target = torch.tensor(ann['color_class'], dtype=torch.long)   # 0: Blue, 1: Other
        
        return img_tensor, bbox_target, object_target, color_target


# ==============================================================================
# 3. Multi-Task Custom Loss Function & Training Loop
# ==============================================================================

def train_custom_model(model, dataloader, epochs=15, lr=0.001, device='cuda'):
    model.to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    
    criterion_bbox = nn.SmoothL1Loss()
    criterion_object = nn.CrossEntropyLoss()
    criterion_color = nn.CrossEntropyLoss()
    
    print(f"Starting Training on {device}...")
    model.train()
    
    for epoch in range(1, epochs + 1):
        running_loss = 0.0
        correct_color = 0
        total_samples = 0
        
        for imgs, bboxes, obj_targets, color_targets in dataloader:
            imgs = imgs.to(device)
            bboxes = bboxes.to(device)
            obj_targets = obj_targets.to(device)
            color_targets = color_targets.to(device)
            
            optimizer.zero_grad()
            
            bbox_pred, obj_pred, color_pred = model(imgs)
            
            # Loss calculations
            loss_box = criterion_bbox(bbox_pred, bboxes)
            loss_obj = criterion_object(obj_pred, obj_targets)
            loss_col = criterion_color(color_pred, color_targets)
            
            # Combined Loss
            total_loss = loss_box * 2.0 + loss_obj * 1.0 + loss_col * 1.5
            total_loss.backward()
            optimizer.step()
            
            running_loss += total_loss.item()
            _, col_preds = torch.max(color_pred, 1)
            correct_color += (col_preds == color_targets).sum().item()
            total_samples += color_targets.size(0)
            
        acc = (correct_color / total_samples) * 100 if total_samples > 0 else 0
        print(f"Epoch [{epoch}/{epochs}] - Loss: {running_loss:.4f} - Color Acc: {acc:.2f}%")

    print("Training Complete! Saving Custom Model Weights...")
    torch.save(model.state_dict(), "custom_traffic_net.pth")


# ==============================================================================
# 4. Box Rendering Logic Rule Implementation
# ==============================================================================

def draw_inference_boxes(image, detections):
    """
    Renders boxes according to prompt specifications:
    - RED RECTANGLE for BLUE CARS
    - BLUE RECTANGLE for OTHER COLOUR CARS
    - COUNTS PEOPLE AT TRAFFIC SIGNAL
    """
    import cv2
    img_cv = cv2.imread(image)
    people_count = 0
    
    for det in detections:
        x, y, w, h = det['box']
        
        if det['type'] == 'person':
            people_count += 1
            # Green box for pedestrian
            cv2.rectangle(img_cv, (x, y), (x + w, y + h), (0, 255, 0), 2)
            cv2.putText(img_cv, f"Person #{people_count}", (x, y - 5),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
        elif det['type'] == 'car':
            if det['color_class'] == 0:  # Blue Car
                # STRICT RULE: RED RECTANGLE FOR BLUE CARS
                cv2.rectangle(img_cv, (x, y), (x + w, y + h), (0, 0, 255), 3)
                cv2.putText(img_cv, "RED BOX: Blue Car", (x, y - 5),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)
            else:  # Other Colour Car
                # STRICT RULE: BLUE RECTANGLE FOR OTHER COLOUR CARS
                cv2.rectangle(img_cv, (x, y), (x + w, y + h), (255, 0, 0), 3)
                cv2.putText(img_cv, "BLUE BOX: Other Car", (x, y - 5),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 2)
                            
    print(f"Total Pedestrians at Signal: {people_count}")
    return img_cv
`;

export const ReproducibilityCode: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(PYTORCH_MODEL_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Code className="w-5 h-5 text-blue-600" />
            Reproducibility & Custom PyTorch Implementation
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete, self-contained PyTorch code to build and train <strong className="text-slate-700">CustomTrafficNet</strong> from scratch without relying on pretrained models.
          </p>
        </div>

        <button
          onClick={copyCode}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-200" /> Copied Code!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" /> Copy PyTorch Code
            </>
          )}
        </button>
      </div>

      {/* Guidelines & Documentation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
          <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5 text-blue-600">
            <BookOpen className="w-4 h-4" /> 1. Custom Architecture
          </h3>
          <p className="text-slate-500 leading-relaxed text-[11px]">
            Designed strictly from scratch with 3 Conv2D blocks + BatchNorm + Spatial Color Pooling head. Predicts bounding boxes and car color logits.
          </p>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
          <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5 text-red-600">
            <FileText className="w-4 h-4" /> 2. Color Box Rules
          </h3>
          <p className="text-slate-500 leading-relaxed text-[11px]">
            Loss function specifically penalizes color classification errors, drawing <strong className="text-red-600 font-semibold">Red Rectangles</strong> around Blue cars and <strong className="text-blue-600 font-semibold">Blue Rectangles</strong> around other colors.
          </p>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
          <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5 text-emerald-600">
            <Terminal className="w-4 h-4" /> 3. Pedestrian Counter
          </h3>
          <p className="text-slate-500 leading-relaxed text-[11px]">
            Parallel objectness head identifies people present at traffic signal crosswalks and outputs total pedestrian count.
          </p>
        </div>
      </div>

      {/* Code Block Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-2 text-blue-400 font-semibold">
            <Terminal className="w-4 h-4 text-blue-400" /> custom_traffic_net.py
          </span>
          <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">Python 3.10 / PyTorch 2.0+</span>
        </div>

        <div className="p-4 overflow-x-auto max-h-[620px] font-mono text-xs text-slate-200 leading-relaxed">
          <pre>{PYTORCH_MODEL_CODE}</pre>
        </div>
      </div>
    </div>
  );
};
