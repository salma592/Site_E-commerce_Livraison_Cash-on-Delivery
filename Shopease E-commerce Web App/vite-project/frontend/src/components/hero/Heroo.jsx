import React from 'react';
import womanImage from "../../assets/woman1.png";

const Heroo = () => {
  return (
    <div>
      <img src={womanImage} alt="Hero" style={{ width: "100vw",height: "85vh",objectFit: "cover", }} />
      <button style={{
          position: "absolute",
          top: "80%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          padding: "12px 24px",
          fontSize: "18px",
          backgroundColor: "#848d62",
          color: "#fff",
          border: "none",
          borderRadius: "160px",
          cursor: "pointer",
        }}>
        Order Now
      </button>
    </div>
  );
};

export default Heroo;