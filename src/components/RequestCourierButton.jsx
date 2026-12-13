
import React, { useState } from "react";
import Swal from "sweetalert2";

const RequestCourierButton = ({
  walletAddress = "YOUR_WALLET_ADDRESS",
  amount = 350,
  onExpired,
  onRequest
}) => {
  const [loading, setLoading] = useState(false);

  const handleRequest = () => {
    if (loading) return;

    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      // Set payment expiry to 24 hours
      const expiryTime = Date.now() + 24 * 60 * 60 * 1000;

      let timerInterval;

      Swal.fire({
        title: "Payment Required",
        html: `
          <div style="padding: 10px 5px;">

            <p style="
              font-size: 14px;
              color: #555;
              margin-bottom: 22px;
            ">
              Please make your payment to the wallet address below
              to request a new courier.
            </p>

            <div style="
              display: flex;
              align-items: center;
              gap: 8px;
              background: #f5f5f5;
              padding: 12px;
              border-radius: 8px;
              margin-bottom: 20px;
            ">
              <input
                id="walletAddress"
                readonly
                value="${walletAddress}"
                style="
                  flex: 1;
                  min-width: 0;
                  border: none;
                  outline: none;
                  background: transparent;
                  font-size: 12px;
                  color: #333;
                "
              />

              <button id="copyWallet" style="
                background: #ff8c00;
                color: white;
                border: none;
                padding: 9px 13px;
                border-radius: 5px;
                cursor: pointer;
              ">
                Copy
              </button>
            </div>

            <div style="
              background: #fff4e5;
              padding: 14px;
              border-radius: 8px;
              margin-bottom: 18px;
            ">
              <p style="
                font-size: 13px;
                color: #9a5700;
                margin: 0 0 7px;
              ">
                Payment deadline
              </p>

              <strong id="paymentCountdown" style="
                font-size: 24px;
                color: #ff8c00;
              ">
                24:00:00
              </strong>
            </div>

            <span style="
              display: block;
              font-size: 13px;
              color: #777;
              margin-top: 15px;
            ">
              You must complete your payment within 24 hours.
              Unpaid requests will expire automatically.
            </span>

          </div>
        `,
        confirmButtonText: "I've Made Payment",
        confirmButtonColor: "#ff8c00",
        allowOutsideClick: false,
        allowEscapeKey: false,

        didOpen: () => {
          const countdown = document.getElementById(
            "paymentCountdown"
          );

          const updateTimer = () => {
            const remaining = Math.max(
              0,
              Math.floor((expiryTime - Date.now()) / 1000)
            );

            const hours = Math.floor(remaining / 3600);
            const minutes = Math.floor((remaining % 3600) / 60);
            const seconds = remaining % 60;

            countdown.textContent =
              `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

            if (remaining <= 0) {
              clearInterval(timerInterval);
              countdown.textContent = "EXPIRED";

              Swal.update({
                confirmButtonText: "Close"
              });

              onExpired?.();
            }
          };

          updateTimer();

          timerInterval = setInterval(updateTimer, 1000);

          document
            .getElementById("copyWallet")
            .addEventListener("click", async () => {
              try {
                await navigator.clipboard.writeText(walletAddress);

                document.getElementById("copyWallet").textContent =
                  "Copied!";

              } catch {
                Swal.showValidationMessage(
                  "Unable to copy. Please copy the address manually."
                );
              }
            });
        },

        willClose: () => {
          clearInterval(timerInterval);
        }

      }).then((result) => {
        if (result.isConfirmed && Date.now() < expiryTime) {

          Swal.fire({
            title: "Confirming Payment...",
            html: `
              <div style="
                padding: 15px 5px;
                display: flex;
                flex-direction: column;
                align-items: center;
              ">
                <div style="
                  width: 38px;
                  height: 38px;
                  border: 4px solid #ffe0b2;
                  border-top-color: #ff8c00;
                  border-radius: 50%;
                  animation: courierSpin 0.8s linear infinite;
                  margin-bottom: 20px;
                "></div>

                <p style="
                  font-size: 13px;
                  color: #777;
                  margin: 0;
                ">
                  This might take a few minutes.
                  Please don't close this window.
                </p>
              </div>
            `,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false
          });

          onRequest?.();
        }
      });

    }, 5000);
  };

  return (
    <>
      <button
        onClick={handleRequest}
        disabled={loading}
        style={{
          backgroundColor: "#ff8c00",
          color: "#fff",
          border: "none",
          padding: "12px 20px",
          borderRadius: "6px",
          cursor: loading ? "not-allowed" : "pointer",
          fontWeight: "600",
          fontSize: "14px",
          opacity: loading ? 0.8 : 1,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "9px"
        }}
      >
        {loading ? (
          <>
            <span style={{
              width: "15px",
              height: "15px",
              border: "2px solid white",
              borderTopColor: "transparent",
              borderRadius: "50%",
              display: "inline-block",
              animation: "courierSpin 0.7s linear infinite"
            }} />
            Processing...
          </>
        ) : (
          `$${amount} / Request New Courier`
        )}
      </button>

      <style>
        {`
          @keyframes courierSpin {
            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>
    </>
  );
};

export default RequestCourierButton;
