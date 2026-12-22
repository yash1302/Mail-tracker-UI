import { useState } from "react";
import { toast } from "react-toastify";
import { parseSheetApi } from "../utils/api.utils.js";

const useSheetParser = () => {
  const [parsing, setParsing] = useState(false);
  const [columnChoice, setColumnChoice] = useState(null);

  const parse = async ({ file, emailColumn, subject, body }) => {
    setParsing(true);
    try {
      const result = await parseSheetApi({ file, emailColumn, subject, body });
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
