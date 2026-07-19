import { HTMLAttributes, ReactNode } from "react";
import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiInfo } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";
import { Tone } from "./Tone";

export interface NoticeProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  readonly tone?: Tone;
  readonly title?: ReactNode;
  readonly icon?: ReactNode;
  readonly children?: ReactNode;
}

const defaultIcons: Readonly<Record<Tone, ReactNode>> = {
  brand: <FiInfo />,
  warning: <FiAlertTriangle />,
  danger: <FiAlertCircle />,
  neutral: <FiCheckCircle />,
};

export function Notice({
  tone = "brand",
  title,
  icon,
  className,
  children,
  ...divProps
}: NoticeProps): React.JSX.Element {
  return (
    <div {...divProps} className={joinClassNames("ui-notice", `ui-notice--${tone}`, className)}>
      <span className="ui-notice__icon" aria-hidden="true">
        {icon ?? defaultIcons[tone]}
      </span>
      <div className="ui-notice__copy">
        {title && <strong>{title}</strong>}
        {children}
      </div>
    </div>
  );
}
