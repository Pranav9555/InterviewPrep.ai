import { Toaster } from "sonner";
import "./App.css";
import { BrowserRouter } from "react-router-dom";
import AppRouter from "./Router/Router";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import summaryApi from "./common";
import { setUserData } from "./redux/userSlice";

function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(`${summaryApi.user.url}`, {
          withCredentials: true,
        });
        dispatch(setUserData(result.data));
      } catch (error) {
        console.log("App error : ", error);
        dispatch(setUserData(null));
      }
    };

    getUser();
  }, [dispatch]);

  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={3000} />
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </>
  );
}

export default App;
