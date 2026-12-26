import { useState } from "react";
import { toast } from "react-toastify";
import { parseSheetApi } from "../utils/api.utils.js";
import { useDevDataState } from "../dev/useDevDataState.js";
import { devParseSheet } from "../dev/sheetFixtures.js";

const useSheetParser = () => {
  const [parsing, setParsing] = useState(false);
  const [columnChoice, setColumnChoice] = useState(null);
  // Dev-only: with a ?data= fixture the sheet is read locally, so demo mode can test it.
  const devData = useDevDataState();

  const parse = async ({ file, emailColumn, subject, body }) => {
    setParsing(true);
    try {
      const args = { file, emailColumn, subject, body };
      const result = devData ? await devParseSheet(args) : await parseSheetApi(args);
      setColumnChoice(null);
      return result.data;
    } catch (err) {
      if (err.status === 400 && err.details?.columns) {
        setColumnChoice({ file, columns: err.details.columns, selected: "" });
      }
      toast.error(err.message);
      return null;
    } finally {
      setParsing(false);
    }
  };

  return { parsing, columnChoice, setColumnChoice, parse };
};

export default useSheetParser;
