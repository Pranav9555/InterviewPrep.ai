import { toast } from "sonner";
import { CgSearchLoading } from "react-icons/cg";
import { useParams } from "react-router-dom";
import Step3Report from "../components/Step3Report";
import { useEffect, useState } from "react";
import axios from "axios";
import summaryApi from "../common";

function InterViewReport() {
  const {id} = useParams();
  const [report,setReport] = useState();

  useEffect(() => {
    const fetchReport = async () => {
     try {
      const result = await axios.get(summaryApi.getInterviewReport.url+id,{withCredentials : true});
      setReport(result.data);
     }
     catch(error) {
      toast.error(error.message || "Unable to fetch Report");
     }
    }
    fetchReport();
  },[])

  if(!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">

        <CgSearchLoading />
        <p className="text-gray-500 text-lg">
          Loading Report ...
        </p>
      </div>
    )
  }
  return (  
    <Step3Report report={report}/>
  );
}

export default InterViewReport;