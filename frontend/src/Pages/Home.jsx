import { FloatingWhatsApp } from "@digicroz/react-floating-whatsapp";
import Hero from "../components/Hero";
import bg from "../assets/bg3.jpg";
import Features from "../components/Features";
import HowItWork from "../components/HowItWork";
import Cta from "../components/Cta";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
function Home() {
  return (
    <div
      className="home-background bg-cover bg-center bg-no-repeat"
       style={{ "--desktop-bg": `url(${bg})` }}
    >
      <Navbar />
      <FloatingWhatsApp
        phoneNumber="919156330583"
        accountName="InterviewPrep.AI"
        avatar="/interviewPrep_logo.jpeg"
        statusMessage="Typically replies within 1 hour"
        chatMessage="Hello! 👋 Welcome to AI Smart Interview. How can we help you?"
        darkMode={false}
        allowClickAway={true}
        allowEsc={true}
        notification={true}
        notificationSound={true}
      />
      <Hero />
      <Features />
      <HowItWork />
      <Cta />
      <Footer />
    </div>
  );
}

export default Home;
