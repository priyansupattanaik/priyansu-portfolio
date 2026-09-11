
import { useId } from 'react';

interface SwitchProps {
  checked: boolean;
  onChange: () => void;
}

const Switch = ({ checked, onChange }: SwitchProps) => {
  const id = useId();
  return (
    <>
      <style>{switchCSS}</style>
      <div className="theme-switch-wrap">
        <label className="switch">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            tabIndex={-1}
            aria-hidden="true"
          />
          <div className="slider round">
            <div className="sun-moon">
              <svg id="moon-dot-1" className="moon-dot" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="moon-dot-2" className="moon-dot" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="moon-dot-3" className="moon-dot" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="light-ray-1" className="light-ray" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="light-ray-2" className="light-ray" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="light-ray-3" className="light-ray" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="cloud-1" className="cloud-dark" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="cloud-2" className="cloud-dark" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="cloud-3" className="cloud-dark" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="cloud-4" className="cloud-light" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="cloud-5" className="cloud-light" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
              <svg id="cloud-6" className="cloud-light" viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={50} />
              </svg>
            </div>
            <div className="stars">
              <svg id="star-1" className="star" viewBox="0 0 20 20">
                <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z" />
              </svg>
              <svg id="star-2" className="star" viewBox="0 0 20 20">
                <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z" />
              </svg>
              <svg id="star-3" className="star" viewBox="0 0 20 20">
                <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z" />
              </svg>
              <svg id="star-4" className="star" viewBox="0 0 20 20">
                <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z" />
              </svg>
            </div>
          </div>
        </label>
      </div>
    </>
  );
}

const switchCSS = `
  .theme-switch-wrap .switch {
    position: relative;
    display: inline-block;
    width: 60px;
    height: 34px;
    transform: scale(0.6);
  }

  .theme-switch-wrap .switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .theme-switch-wrap .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #2463EB;
    -webkit-transition: 0.4s;
    transition: 0.4s;
    z-index: 0;
    overflow: hidden;
  }

  .theme-switch-wrap .sun-moon {
    position: absolute;
    content: "";
    height: 26px;
    width: 26px;
    left: 4px;
    bottom: 4px;
    background-color: yellow;
    -webkit-transition: 0.4s;
    transition: 0.4s;
  }

  .theme-switch-wrap input:checked + .slider {
    background-color: black;
  }

  .theme-switch-wrap input:focus + .slider {
    box-shadow: 0 0 1px #2463EB;
  }

  .theme-switch-wrap input:checked + .slider .sun-moon {
    -webkit-transform: translateX(26px);
    -ms-transform: translateX(26px);
    transform: translateX(26px);
    background-color: white;
    -webkit-animation: sw-rotate-center 0.6s ease-in-out both;
    animation: sw-rotate-center 0.6s ease-in-out both;
  }

  .theme-switch-wrap .moon-dot {
    opacity: 0;
    transition: 0.4s;
    fill: gray;
  }

  .theme-switch-wrap input:checked + .slider .sun-moon .moon-dot {
    opacity: 1;
  }

  .theme-switch-wrap .slider.round {
    border-radius: 34px;
  }

  .theme-switch-wrap .slider.round .sun-moon {
    border-radius: 50%;
  }

  .theme-switch-wrap #moon-dot-1 { left: 10px; top: 3px; position: absolute; width: 6px; height: 6px; z-index: 4; }
  .theme-switch-wrap #moon-dot-2 { left: 2px; top: 10px; position: absolute; width: 10px; height: 10px; z-index: 4; }
  .theme-switch-wrap #moon-dot-3 { left: 16px; top: 18px; position: absolute; width: 3px; height: 3px; z-index: 4; }

  .theme-switch-wrap #light-ray-1 { left: -8px; top: -8px; position: absolute; width: 43px; height: 43px; z-index: -1; fill: white; opacity: 10%; }
  .theme-switch-wrap #light-ray-2 { left: -50%; top: -50%; position: absolute; width: 55px; height: 55px; z-index: -1; fill: white; opacity: 10%; }
  .theme-switch-wrap #light-ray-3 { left: -18px; top: -18px; position: absolute; width: 60px; height: 60px; z-index: -1; fill: white; opacity: 10%; }

  .theme-switch-wrap .cloud-light {
    position: absolute; fill: #eee;
    animation-name: sw-cloud-move; animation-duration: 6s; animation-iteration-count: infinite;
  }

  .theme-switch-wrap .cloud-dark {
    position: absolute; fill: #ccc;
    animation-name: sw-cloud-move; animation-duration: 6s; animation-iteration-count: infinite; animation-delay: 1s;
  }

  .theme-switch-wrap #cloud-1 { left: 30px; top: 15px; width: 40px; }
  .theme-switch-wrap #cloud-2 { left: 44px; top: 10px; width: 20px; }
  .theme-switch-wrap #cloud-3 { left: 18px; top: 24px; width: 30px; }
  .theme-switch-wrap #cloud-4 { left: 36px; top: 18px; width: 40px; }
  .theme-switch-wrap #cloud-5 { left: 48px; top: 14px; width: 20px; }
  .theme-switch-wrap #cloud-6 { left: 22px; top: 26px; width: 30px; }

  @keyframes sw-cloud-move {
    0% { transform: translateX(0px); }
    40% { transform: translateX(4px); }
    80% { transform: translateX(-4px); }
    100% { transform: translateX(0px); }
  }

  .theme-switch-wrap .stars {
    transform: translateY(-32px);
    opacity: 0;
    transition: 0.4s;
  }

  .theme-switch-wrap .star {
    fill: white;
    position: absolute;
    -webkit-transition: 0.4s;
    transition: 0.4s;
    animation-name: sw-star-twinkle;
    animation-duration: 2s;
    animation-iteration-count: infinite;
  }

  .theme-switch-wrap input:checked + .slider .stars {
    -webkit-transform: translateY(0);
    -ms-transform: translateY(0);
    transform: translateY(0);
    opacity: 1;
  }

  .theme-switch-wrap #star-1 { width: 20px; top: 2px; left: 3px; animation-delay: 0.3s; }
  .theme-switch-wrap #star-2 { width: 6px; top: 16px; left: 3px; }
  .theme-switch-wrap #star-3 { width: 12px; top: 20px; left: 10px; animation-delay: 0.6s; }
  .theme-switch-wrap #star-4 { width: 18px; top: 0px; left: 18px; animation-delay: 1.3s; }

  @keyframes sw-star-twinkle {
    0% { transform: scale(1); }
    40% { transform: scale(1.2); }
    80% { transform: scale(0.8); }
    100% { transform: scale(1); }
  }

  @keyframes sw-rotate-center {
    0% { transform: translateX(26px) rotate(0); }
    100% { transform: translateX(26px) rotate(360deg); }
  }
`;

export default Switch;
