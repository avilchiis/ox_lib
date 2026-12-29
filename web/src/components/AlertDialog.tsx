import { Button, Modal } from "@heroui/react";
import { color } from "../lib/colors";
import { FaIcon, type IconProp } from "../icons/Icon";
import { Markdown } from "./Markdown";

export type AlertData = {
  header?: string;
  content?: string;
  centered?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  overflow?: boolean;
  cancel?: boolean;
  labels?: { cancel?: string; confirm?: string };
  icon?: IconProp;
  iconColor?: string;
  danger?: boolean;
};

const widths = { xs: 320, sm: 380, md: 440, lg: 620, xl: 780 };

export default function AlertDialog({ data, open, labels, onAnswer }: { data: AlertData; open: boolean; labels: { cancel: string; confirm: string }; onAnswer: (answer: "cancel" | "confirm") => void }) {
  return (
    <Modal.Backdrop isOpen={open} onOpenChange={(next) => !next && open && onAnswer("cancel")} isDismissable={false} variant="transparent">
      <Modal.Container scroll={data.overflow ? "inside" : "outside"} placement={data.centered ? "center" : "top"} className={data.centered ? "" : "dialog-top"}>
        <Modal.Dialog role="alertdialog" className="panel dialog alert" style={{ width: widths[data.size ?? "md"] ?? widths.md, maxWidth: "calc(100vw - 48px)" }}>
          {data.header && (
            <Modal.Heading className="t-head dialog-head">
              {data.icon && <FaIcon icon={data.icon} size={15} color={color(data.iconColor, data.danger ? "var(--danger)" : "var(--ox-soft)")} />}
              <Markdown>{data.header}</Markdown>
            </Modal.Heading>
          )}
          {data.content && (
            <div className="dialog-body description">
              <Markdown>{data.content}</Markdown>
            </div>
          )}
          <footer className="dialog-foot">
            {data.cancel && (
              <Button autoFocus variant="tertiary" onPress={() => onAnswer("cancel")}>
                {data.labels?.cancel || labels.cancel}
              </Button>
            )}
            <Button autoFocus={!data.cancel} variant={data.danger ? "danger" : "primary"} onPress={() => onAnswer("confirm")}>
              {data.labels?.confirm || labels.confirm}
            </Button>
          </footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
