import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { fetchNui, useNuiEvent } from "./lib/nui";
import { applyPrimary } from "./lib/colors";
import { Notifications } from "./components/Notifications";
import { TextUI } from "./components/TextUI";
import { ProgressBar, ProgressCircle } from "./components/Progress";
import { ContextMenu } from "./components/ContextMenu";
import { ListMenu } from "./components/ListMenu";
import { RadialMenu } from "./components/RadialMenu";
import { SkillCheck } from "./components/SkillCheck";
import { Objectives } from "./components/Objectives";
import { Countdown } from "./components/Countdown";
import { Meters } from "./components/Meters";
import { InfoPanels } from "./components/InfoPanels";
import { WorkPanel } from "./components/WorkPanel";
import { QuickRequest } from "./components/QuickRequest";
import type { DialogData } from "./components/InputDialog";
import type { AlertData } from "./components/AlertDialog";

type Labels = { cancel: string; close: string; confirm: string; more: string; required?: string; search?: string; noResults?: string; moreSteps?: string; accept?: string; decline?: string; hold?: string };

const InputDialog = lazy(() => import("./components/InputDialog"));
const AlertDialog = lazy(() => import("./components/AlertDialog"));

export const App = () => {
  const [labels, setLabels] = useState<Labels>({ cancel: "Cancel", close: "Close", confirm: "Confirm", more: "More..." });
  const [dialog, setDialog] = useState<{ data: DialogData; run: number } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [alert, setAlert] = useState<{ data: AlertData; run: number } | null>(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const run = useRef(0);
  const timer = useRef(0);

  useNuiEvent<{ ui?: Partial<Labels> }>("setLocale", (data) => setLabels((old) => ({ ...old, ...data?.ui })));
  useNuiEvent<DialogData>("openDialog", (data) => {
    clearTimeout(timer.current);
    run.current += 1;
    setDialog({ data, run: run.current });
    setDialogOpen(true);
  });

  useNuiEvent<AlertData>("sendAlert", (data) => {
    run.current += 1;
    setAlert({ data, run: run.current });
    setAlertOpen(true);
  });
  useNuiEvent("closeAlertDialog", () => setAlertOpen(false));

  const finish = (after?: () => void) => {
    setDialogOpen(false);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setDialog(null);
      after?.();
    }, 200);
  };
  useNuiEvent("closeInputDialog", () => finish());

  useEffect(() => {
    fetchNui<{ primaryColor: string; primaryShade: number }>("getConfig").then((config) => applyPrimary(config?.primaryColor ?? "blue", config?.primaryShade ?? 8));
    fetchNui("init");
  }, []);

  return (
    <>
      <ProgressBar labels={labels} />
      <ProgressCircle labels={labels} />
      <Notifications />
      <TextUI labels={labels} />
      <ContextMenu labels={labels} />
      <ListMenu labels={labels} />
      <RadialMenu labels={labels} />
      <SkillCheck />
      <QuickRequest labels={labels} />
      <Objectives labels={labels} />
      <Countdown />
      <Meters />
      <InfoPanels />
      <WorkPanel />
      {alert && (
        <Suspense fallback={null}>
          <AlertDialog
            key={alert.run}
            data={alert.data}
            open={alertOpen}
            labels={labels}
            onAnswer={(answer) => {
              setAlertOpen(false);
              fetchNui("closeAlert", answer);
            }}
          />
        </Suspense>
      )}
      {dialog && (
        <Suspense fallback={null}>
          <InputDialog key={dialog.run} data={dialog.data} open={dialogOpen} labels={labels} onCancel={() => finish(() => fetchNui("inputData"))} onSubmit={(values) => finish(() => fetchNui("inputData", values))} />
        </Suspense>
      )}
    </>
  );
};
