"use client";

import { FiRefreshCw } from "react-icons/fi";
import { Button } from "@/shared/components/Button";

export function RetryConnectionButton(): React.JSX.Element {
  return (
    <Button
      variant="primary"
      size="large"
      fullWidth
      leadingIcon={<FiRefreshCw />}
      onClick={(): void => window.location.reload()}
    >
      Reintentar
    </Button>
  );
}
