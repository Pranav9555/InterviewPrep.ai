import { useState, useEffect } from "react";
import { RiMenu3Line } from "react-icons/ri";
import styled from "styled-components";
import { IoClose } from "react-icons/io5";
import { MdOutlineRocketLaunch } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";

const StyledWrapper = styled.div`
  .button {
    position: relative;
    overflow: hidden;
    height: 2.5rem;
    padding: 0 1rem;
    border-radius: 1.5rem;
    background: #3d3a4e;
    background-size: 400%;
    color: #fff;
    border: none;
    cursor: pointer;
  }

  .button:hover::before {
    transform: scaleX(1);
  }

  .button-content {
    position: relative;
    z-index: 1;
  }

  .button::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    transform: scaleX(0);
    transform-origin: 0 50%;
    width: 100%;
    height: inherit;
    border-radius: inherit;
    background: linear-gradient(
      82.3deg,
      rgba(150, 93, 233, 1) 10.8%,
      rgba(99, 88, 238, 1) 94.3%
    );
    transition: all 0.475s;
  }
`;

const links = [
  { name: "Home", href: "#home" },
  { name: "Features", href: "#feature" },
  { name: "How it Works", href: "#works" },
  { name: "Contact", href: "#footer" },
];

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    document.querySelector(id)?.scrollIntoView({
      behavior: "smooth",
    });

    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-all duration-300 bg-white backdrop-blur-xl border-b border-gray-200 }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Logo */}

        <Link to="/" className="flex items-center gap-3">
          <img
            src="/InterviewPrep_logo.png"
            alt=""
            className="h-full w-48 rounded-xl"
          />
        </Link>

        {/* Desktop */}

        <nav className="hidden items-center gap-10 lg:flex">
          {links.map((link) => (
            <button
              key={link.name}
              onClick={() => scrollToSection(link.href)}
              className="text-gray-800 transition hover:text-green-600 cursor-pointer"
            >
              {link.name}
            </button>
          ))}
        </nav>

        {/* Right */}

        <div className="hidden items-center gap-4 lg:flex">

          <StyledWrapper>
            <button className="button"
            onClick={() => navigate("/auth")}
            >
              <span
                className="button-content font-semibold"
                
              >
                Get Started
              </span>
            </button>
          </StyledWrapper>
        </div>

        {/* Mobile */}

        <button
          className="lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <IoClose size={28} /> : <RiMenu3Line size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}

      {mobileOpen && (
        <div className="border-t bg-white lg:hidden">
          <div className="flex flex-col items-center gap-6 px-6 py-6">
            {links.map((link) => (
              <button
                key={link.name}
                onClick={() => scrollToSection(link.href)}
                className="text-left text-gray-700"
              >
                {link.name}
              </button>
            ))}


            <button className="flex gap-2 items-center rounded-full bg-green-500 px-2 py-3 font-semibold text-white transition hover:bg-green-600 "
            onClick={() => navigate("/auth")}
            >
              Start Free
              <MdOutlineRocketLaunch />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
