"use client";

import { Controller, FieldPath, FieldValues } from "react-hook-form";
import ImageUrlCropInput from "./image-url-crop-input";

type FormImageUrlCropInputProps = {
  name: FieldPath<FieldValues>;
  label: string;
};

function FormImageUrlCropInput<TFieldValues extends FieldValues = FieldValues>({
  name,
  label,
}: FormImageUrlCropInputProps & { name: FieldPath<TFieldValues> }) {
  return (
    <Controller
      name={name}
      render={({ field }) => (
        <ImageUrlCropInput
          label={label}
          value={field.value ?? ""}
          onChange={field.onChange}
        />
      )}
    />
  );
}

export default FormImageUrlCropInput;
