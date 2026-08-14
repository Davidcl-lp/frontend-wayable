"use client";

import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { IconButton } from "@/shared/components/IconButton";
import { TextField, TextFieldProps } from "@/shared/components/TextField";

export type PasswordFieldProps = Omit<TextFieldProps, "type" | "trailingAction">;

export function PasswordField(props: PasswordFieldProps): React.JSX.Element {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={isVisible ? "text" : "password"}
      trailingAction={
        <IconButton
          label={isVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
          icon={isVisible ? <FiEyeOff /> : <FiEye />}
          appearance="transparent"
          size="small"
          aria-pressed={isVisible}
          onClick={(): void => setIsVisible(!isVisible)}
        />
      }
    />
  );
}
