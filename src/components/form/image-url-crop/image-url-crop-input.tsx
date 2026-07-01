"use client";

import { useCallback, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useCropImageFromUrlService } from "@/services/api/services/files";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";

type ImageUrlCropInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export default function ImageUrlCropInput({
  label,
  value,
  onChange,
}: ImageUrlCropInputProps) {
  const [showCropper, setShowCropper] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [imageError, setImageError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropError, setCropError] = useState<string | null>(null);
  // The URL we opened the cropper against — cropping operates on this source,
  // which is always the current form value.
  const cropImageFromUrl = useCropImageFromUrlService();

  const onCropComplete = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    setImageError(false);
    setCropError(null);
  };

  const handleOpenCropper = () => {
    if (value) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropError(null);
      setShowCropper(true);
    }
  };

  const handleCropConfirm = async () => {
    if (!croppedAreaPixels || !value) return;

    setUploading(true);
    setCropError(null);
    try {
      const { status, data } = await cropImageFromUrl({
        imageUrl: value,
        x: croppedAreaPixels.x,
        y: croppedAreaPixels.y,
        width: croppedAreaPixels.width,
        height: croppedAreaPixels.height,
      });

      if (status === HTTP_CODES_ENUM.CREATED && data?.file?.path) {
        onChange(data.file.path);
        setShowCropper(false);
      } else {
        setCropError("Could not crop this image. Please check the URL.");
      }
    } catch {
      setCropError("Could not crop this image. Please check the URL.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <Label>{label}</Label>
      <Input
        value={value}
        onChange={handleUrlChange}
        placeholder="https://example.com/image.jpg"
      />

      {value && !imageError && (
        <div className="mt-1 flex items-start gap-3">
          <img
            src={value}
            alt="Preview"
            className="size-20 rounded-md border object-cover"
            onError={() => setImageError(true)}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenCropper}
          >
            Crop Image
          </Button>
        </div>
      )}

      {imageError && value && (
        <p className="text-sm text-destructive">
          Could not load image from this URL
        </p>
      )}

      <Dialog open={showCropper} onOpenChange={setShowCropper}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crop Image</DialogTitle>
            <DialogDescription>
              Drag to reposition and use the slider to zoom. The square area
              will be saved as the image.
            </DialogDescription>
          </DialogHeader>
          <div className="relative h-80 w-full">
            {value && (
              <Cropper
                image={value}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            )}
          </div>
          <div className="flex items-center gap-2 px-1">
            <Label className="shrink-0 text-sm">Zoom</Label>
            <input
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full"
            />
          </div>
          {cropError && <p className="text-sm text-destructive">{cropError}</p>}
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setShowCropper(false)}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button onClick={handleCropConfirm} disabled={uploading}>
              {uploading ? "Processing..." : "Apply Crop"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
