"use client";

import MenuItem from "@mui/material/MenuItem";
import TextField, { type TextFieldProps } from "@mui/material/TextField";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

export type SelectOption = {
  label: string;
  value: string | number;
};

type FormSelectProps<TFieldValues extends FieldValues> = Omit<
  TextFieldProps,
  "name" | "defaultValue" | "select"
> & {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  options: SelectOption[];
};

export function FormSelect<TFieldValues extends FieldValues>({
  control,
  name,
  options,
  helperText,
  ...props
}: FormSelectProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          {...props}
          select
          value={field.value ?? ""}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? helperText}
        >
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );
}
