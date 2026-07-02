"use client";

import TextField, { type TextFieldProps } from "@mui/material/TextField";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

type FormTextFieldProps<TFieldValues extends FieldValues> = Omit<
  TextFieldProps,
  "name" | "defaultValue"
> & {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
};

export function FormTextField<TFieldValues extends FieldValues>({
  control,
  name,
  helperText,
  ...props
}: FormTextFieldProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          {...props}
          value={field.value ?? ""}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? helperText}
        />
      )}
    />
  );
}
