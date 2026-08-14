import { FaPhoneVolume } from "react-icons/fa6";
import { CiMail } from "react-icons/ci";
function Footer() {
  const links = [
    { name: "Home", href: "#home" },
    { name: "Features", href: "#feature" },
    { name: "How It Works", href: "#works" },
    { name: "Login", href: "/auth" },
  ];
  return (
    <footer className=" bg-gradient-to-b from-slate-900 via-slate-950 to-black  mt-16" id="footer">
      <div className=" max-w-7xl grid gap-12 px-6 py-16 md:grid-cols-3 text-white">
        {/* col 1  */}
        <div>
          <img
            src="/interviewPrep_logo.jpeg"
            alt="interviewPrep.ai logo"
            loading="lazy"
            className="w-44"
          />
          <p className="text-white leading-7 mx-auto font-[Plus_Jakarta_Sans] mt-4">
            Practice personalized AI interviews, receive instant feedback, and
            improve your confidence with detailed performance insights before
            your real interview.
          </p>
        </div>

        {/* col 2 */}
        <div>
          <h3 className="text-xl font-semibold tracking-wide font-[Plus_Jakarta_Sans] mb-5">
            Quick Links
          </h3>
          <div className="flex flex-col gap-2 mt-4">
            {links.map((link) => (
              <a
                href={link.href}
                key={link.name}
                className=" transition-colors duration-300 hover:text-green-400"
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>

        {/* col 3 */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xl font-semibold tracking-wide mb-5 font-[Plus_Jakarta_Sans] ">
            Contact Info
          </h3>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 text-green-400">
              <CiMail size={20} />
            </div>

            <a
              href="mailto:pranavphalke97975@gmail.com"
              className=" hover:text-green-400 transition"
            >
              pranavphalke97975@gmail.com
            </a>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-green-500/10  flex justify-center items-center rounded-full text-green-400">
              <FaPhoneVolume size={20} />
            </div>
            <a href="#" className="hover:text-green-400 transition">
              +91 9156330583
            </a>
          </div>
        </div>
      </div>

      <div className=" h-px bg-white/10"></div>

      <div className="flex flex-col items-center justify-between gap-4 text-sm text-slate-500 md:flex-row pb-4 p-4">
        <p>© 2026 InterviewPrep.AI. All rights reserved.</p>

        <p>
          Designed & Developed by 
          <a className="text-green-400" href="https://www.linkedin.com/in/pranav-phalke-112a162ab" target="blank">   Pranav Abasaheb Phalke</a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
