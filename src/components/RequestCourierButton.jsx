
import React, { useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const defaultCouriers = [
  {
    id: 1,
    name: "Ariel Ben-David",
    rating: 4.9,
    deliveryTime: "10–15 hours",
    price: 250,
    availability: "Currently unavailable",
    available: false,
    image:
      "https://images.pexels.com/photos/4393663/pexels-photo-4393663.jpeg",
  },
  {
    id: 2,
    name: "Yael Shapiro",
    rating: 4.8,
    deliveryTime: "5–6 hours",
    price: 350,
    availability: "Currently unavailable",
    available: false,
    image:
      "https://images.pexels.com/photos/4393664/pexels-photo-4393664.jpeg",
  },
  {
    id: 3,
    name: "Omer Mizrahi",
    rating: 4.9,
    deliveryTime: "2–3 hours",
    price: 450,
    availability: "Available Sunday to Wednesday",
    available: true,
    image:
      "https://images.pexels.com/photos/4393665/pexels-photo-4393665.jpeg",
  },
  {
    id: 5,
    name: "Eitan Cohen",
    rating: 5.0,
    deliveryTime: "Instant delivery",
    price: 875,
    availability: "fast delivery record",
    available: true,
    image:
      "https://images.pexels.com/photos/2380794/pexels-photo-2380794.jpeg",
  },
  {
    id: 4,
    name: "Noa Goldstein",
    rating: 5.0,
    deliveryTime: "1:30mins hour",
    price: 600,
    availability: "Available Sunday to Friday",
    available: true,
    image:
      "https://images.pexels.com/photos/4393666/pexels-photo-4393666.jpeg",
  },
  
];

const escapeHTML = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[char];
  });

export default function RequestCourierButton({
  walletAddress = "YOUR_WALLET_ADDRESS_HERE",
  couriers = defaultCouriers,
  onSelect,
  onExpired,
  onRequest,
}) {
  const [loading, setLoading] = useState(false);

  // FIND COURIERS
  const findCouriers = async () => {
    if (loading) return;

    setLoading(true);

    if (onRequest) onRequest();

    Swal.fire({
      title: "Finding nearby couriers...",
      html: `
        <div class="courier-loader"></div>
        <p style="color:#666; margin-top:15px;">
          Please wait while we find available couriers.
        </p>
      `,
      showConfirmButton: false,
      allowOutsideClick: false,
      allowEscapeKey: false,
      customClass: {
        popup: "parcel-popup",
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 4000));

    Swal.close();
    setLoading(false);

    showCourierList();
  };

  // SHOW COURIER LIST
  const showCourierList = () => {
    const courierHTML = couriers
      .map(
        (courier) => `
          <div class="courier-card">

            <img
              src="${escapeHTML(courier.image)}"
              alt="${escapeHTML(courier.name)}"
              class="courier-photo"
              onerror="this.onerror=null;this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(courier.name)}&background=f1f1f1&color=333&size=200';"
            />

            <h3>${escapeHTML(courier.name)}</h3>

            <p class="courier-rating">
              ⭐ ${Number(courier.rating).toFixed(1)} / 5.0
            </p>

            <div class="delivery-info">
              🚚 ${escapeHTML(courier.deliveryTime)}
            </div>

            <div class="courier-price">
              $${Number(courier.price).toLocaleString("en-US")}
            </div>

            <p class="availability-label ${
              courier.available ? "available" : "unavailable"
            }">
              ${escapeHTML(courier.availability)}
            </p>

            <button
              class="select-courier-btn ${
                courier.available ? "" : "disabled-courier-btn"
              }"
              data-courier-id="${escapeHTML(courier.id)}"
            >
              ${courier.available ? "Select Courier" : "Unavailable"}
            </button>

          </div>
        `
      )
      .join("");

    Swal.fire({
      title: "Available Couriers",
      html: `
        <p class="courier-subtitle">
          Choose your preferred delivery option.
        </p>

        <div class="courier-grid">
          ${courierHTML}
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      width: "760px",
      customClass: {
        popup: "parcel-popup courier-popup",
      },
      didOpen: () => {
        document
          .querySelectorAll(".select-courier-btn")
          .forEach((button) => {
            button.addEventListener("click", () => {
              const selectedId = button.dataset.courierId;

              const selectedCourier = couriers.find(
                (courier) =>
                  String(courier.id) === String(selectedId)
              );

              if (!selectedCourier) return;

              // BLOCK UNAVAILABLE COURIERS
              if (!selectedCourier.available) {
                Swal.fire({
                  icon: "warning",
                  title: "Courier Not Available",
                  text: "Sorry, this courier is currently unavailable. Please select another courier.",
                  confirmButtonText: "Choose Another Courier",
                  confirmButtonColor: "#f59e0b",
                }).then(() => {
                  showCourierList();
                });

                return;
              }

              // SPECIAL $600 COURIER FLOW: demo-only access fee screen
              Swal.close();

              if (onSelect) onSelect(selectedCourier);

              setTimeout(() => {
                if (Number(selectedCourier.price) === 600) {
                  showCourierAccessFeePage(selectedCourier);
                } else {
                  showPaymentPage(selectedCourier);
                }
              }, 250);
            });
          });
      },
    });
  };

  // $600 courier flow. The interface records a payment-confirmation request
  // locally; without a payment provider/backend it cannot verify a transaction.
  const showCourierAccessFeePage = (courier) => {
    const safeName = escapeHTML(courier.name);
    const safeImage = escapeHTML(courier.image);

    Swal.fire({
      title: "Courier Selected",
      html: `
        <div class="access-flow">
          <div class="access-status-pill"><span></span> Courier selection saved</div>
          <div class="selected-courier access-selected-courier">
            <img src="${safeImage}" alt="${safeName}" />
            <div>
              <p class="selected-label">Selected courier</p>
              <h3>${safeName}</h3>
              <p class="selected-rating">⭐ ${Number(courier.rating).toFixed(1)} rating</p>
            </div>
          </div>
          <div class="access-fee-box">
            <span>Courier details access fee</span>
            <strong>$115</strong>
          </div>
          <p class="access-copy">
            Submit your payment and request confirmation to proceed to the
            courier details stage.
          </p>
          <button id="show-access-payment-btn" class="made-payment-btn">
            Continue to payment
          </button>
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      allowOutsideClick: false,
      width: "520px",
      customClass: { popup: "parcel-popup payment-popup" },
      didOpen: () => {
        document.getElementById("show-access-payment-btn")?.addEventListener("click", () => {
          showAccessFeePaymentPage(courier);
        });
      },
    });
  };

  const showAccessFeePaymentPage = (courier) => {
    const safeWallet = escapeHTML(walletAddress);
    let countdownInterval;

    const formatTime = (seconds) => {
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return [minutes, secs].map((v) => String(v).padStart(2, "0")).join(":");
    };

    const renderPendingScreen = (remainingSeconds) => {
      Swal.update({
        title: "Confirming Payment",
        showCloseButton: false,
        allowEscapeKey: false,
        allowOutsideClick: false,
        html: `
          <div class="access-flow access-pending">
            <div class="access-loader" aria-hidden="true"></div>
            <h3 class="access-heading">Payment confirmation in progress</h3>
            <p class="access-copy">
              Your confirmation request is being held for review. Please keep
              this page open while the confirmation window runs.
            </p>
            <div class="countdown-box">
              <p>Confirmation window remaining</p>
              <strong id="access-countdown">${formatTime(remainingSeconds)}</strong>
            </div>
            <p class="do-not-refresh"><span>!</span> Do not refresh or close this page.</p>
            <p class="access-footnote">
              Status: Awaiting payment verification
            </p>
          </div>
        `,
      });
    };

    Swal.fire({
      title: "Courier Details Access",
      html: `
        <div class="payment-container access-flow">
          <p class="payment-instruction">
            Complete the additional payment to request access to the courier details.
          </p>
          <div class="access-fee-box">
            <span>Details access fee</span><strong>$115</strong>
          </div>
          <label class="wallet-label">Payment Wallet Address</label>
          <div class="wallet-copy-box">
            <input id="access-wallet-address" type="text" value="${safeWallet}" readonly />
            <button id="access-copy-wallet" type="button">Copy</button>
          </div>
          <p id="access-copy-status" class="copy-status"></p>
          <p class="payment-note">
            After completing the transfer, select the button below to submit
            your payment confirmation request.
          </p>
          <button id="confirm-access-payment" class="made-payment-btn">
            I've Made Payment
          </button>
          <p class="do-not-refresh"><span>!</span> Do not refresh this page after submitting.</p>
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      allowOutsideClick: false,
      allowEscapeKey: false,
      width: "520px",
      customClass: { popup: "parcel-popup payment-popup" },
      didOpen: () => {
        const walletInput = document.getElementById("access-wallet-address");
        const copyButton = document.getElementById("access-copy-wallet");
        const copyStatus = document.getElementById("access-copy-status");

        copyButton?.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(walletAddress);
          } catch (error) {
            walletInput.select();
            walletInput.setSelectionRange(0, 99999);
            try {
              document.execCommand("copy");
            } catch (copyError) {
              copyStatus.textContent = "Please copy the wallet address manually.";
              return;
            }
          }
          copyButton.textContent = "Copied!";
          copyStatus.textContent = "Wallet address copied.";
        });

        document.getElementById("confirm-access-payment")?.addEventListener("click", () => {
          let remainingSeconds = 30 * 60;
          renderPendingScreen(remainingSeconds);

          countdownInterval = setInterval(() => {
            remainingSeconds -= 1;
            const countdown = document.getElementById("access-countdown");
            if (countdown) countdown.textContent = formatTime(Math.max(remainingSeconds, 0));

            if (remainingSeconds <= 0) {
              clearInterval(countdownInterval);
              Swal.update({
                title: "Verification Pending",
                html: `
                  <div class="access-flow">
                    <div class="access-status-pill"><span></span> Awaiting verification</div>
                    <h3 class="access-heading">Your request is still pending</h3>
                    <p class="access-copy">
                      This page has completed its 30-minute waiting period.
                      A payment provider or server-side verification service is
                      required to confirm the transfer and release courier details.
                    </p>
                    <p class="access-footnote">No payment status has been verified.</p>
                  </div>
                `,
                showConfirmButton: true,
                confirmButtonText: "Close",
                confirmButtonColor: "#f59e0b",
              });
            }
          }, 1000);
        });
      },
      willClose: () => {
        if (countdownInterval) clearInterval(countdownInterval);
      },
    });
  };

  // PAYMENT PAGE
  const showPaymentPage = (courier) => {
    let remainingSeconds = 24 * 60 * 60;
    let countdownInterval;

    const formatTime = (seconds) => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;

      return [hours, minutes, secs]
        .map((value) => String(value).padStart(2, "0"))
        .join(":");
    };

    const safeWallet = escapeHTML(walletAddress);
    const safeName = escapeHTML(courier.name);
    const safeImage = escapeHTML(courier.image);
    const safeDeliveryTime = escapeHTML(courier.deliveryTime);
    const safeAvailability = escapeHTML(courier.availability);

    const formattedPrice = `$${Number(courier.price).toLocaleString(
      "en-US"
    )}`;

    Swal.fire({
      title: "Payment Required",
      html: `
        <div class="payment-container">

          <div class="selected-courier">

            <img
              src="${safeImage}"
              alt="${safeName}"
              onerror="this.onerror=null;this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(courier.name)}&background=f1f1f1&color=333&size=200';"
            />

            <div>
              <p class="selected-label">Your selected courier</p>
              <h3>${safeName}</h3>

              <p class="selected-rating">
                ⭐ ${Number(courier.rating).toFixed(1)} rating
              </p>

              <p class="selected-delivery">
                🚚 ${safeDeliveryTime}
              </p>

              <p class="selected-availability">
                ${safeAvailability}
              </p>
            </div>

          </div>

          <div class="payment-divider"></div>

          <p class="payment-instruction">
            Complete your payment using the wallet address below.
          </p>

          <div class="amount-box">
            <span>Courier delivery fee</span>
            <strong>${formattedPrice}</strong>
          </div>

          <label class="wallet-label">
            Payment Wallet Address
          </label>

          <div class="wallet-copy-box">
            <input
              id="parcel-wallet-address"
              type="text"
              value="${safeWallet}"
              readonly
            />

            <button id="copy-wallet-btn" type="button">
              Copy
            </button>
          </div>

          <p id="copy-status" class="copy-status"></p>

          <div class="countdown-box">
            <p>Complete payment within:</p>
            <strong id="payment-countdown">24:00:00</strong>
          </div>

          <p class="payment-note">
            After making your payment, click the button below
            to notify us.
          </p>

          <button id="made-payment-btn" class="made-payment-btn">
            I've Made Payment
          </button>

        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      allowOutsideClick: false,
      allowEscapeKey: false,
      width: "550px",
      customClass: {
        popup: "parcel-popup payment-popup",
      },

      didOpen: () => {
        const copyButton = document.getElementById("copy-wallet-btn");

        const walletInput = document.getElementById(
          "parcel-wallet-address"
        );

        const copyStatus = document.getElementById("copy-status");

        const countdown = document.getElementById(
          "payment-countdown"
        );

        const paymentButton = document.getElementById(
          "made-payment-btn"
        );

        // COPY WALLET ADDRESS
        copyButton.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(walletAddress);
          } catch (error) {
            walletInput.select();
            walletInput.setSelectionRange(0, 99999);

            try {
              document.execCommand("copy");
            } catch (copyError) {
              copyStatus.textContent =
                "Please copy the wallet address manually.";
              return;
            }
          }

          copyButton.textContent = "Copied!";
          copyStatus.textContent =
            "Wallet address copied successfully.";

          setTimeout(() => {
            copyButton.textContent = "Copy";
            copyStatus.textContent = "";
          }, 2500);
        });

        // 24-HOUR COUNTDOWN
        countdownInterval = setInterval(() => {
          remainingSeconds--;

          countdown.textContent = formatTime(remainingSeconds);

          if (remainingSeconds <= 0) {
            clearInterval(countdownInterval);

            Swal.fire({
              icon: "warning",
              title: "Payment Time Expired",
              text: "Your payment window has expired. Please request a courier again.",
              confirmButtonColor: "#f59e0b",
            });

            if (onExpired) onExpired(courier);
          }
        }, 1000);

        // PAYMENT CONFIRMATION
        paymentButton.addEventListener("click", () => {
          clearInterval(countdownInterval);

          Swal.fire({
            title: "Confirming Payment...",
            html: `
              <div class="courier-loader"></div>
              <p style="color:#666; margin-top:15px;">
                This might take a few minutes.
                Please don't close this window.
              </p>
            `,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            customClass: {
              popup: "parcel-popup",
            },
          });
        });
      },

      willClose: () => {
        if (countdownInterval) {
          clearInterval(countdownInterval);
        }
      },
    });
  };

  return (
    <>
      <button
        type="button"
        className="request-courier-button"
        onClick={findCouriers}
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="button-spinner"></span>
            Finding nearby couriers...
          </>
        ) : (
          "Request New Courier"
        )}
      </button>

      <style>{`
        .request-courier-button {
          background: #f59e0b;
          color: #fff;
          border: none;
          padding: 14px 25px;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: 0.2s ease;
        }

        .request-courier-button:hover {
          background: #d97706;
        }

        .request-courier-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .button-spinner,
        .courier-loader {
          width: 25px;
          height: 25px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #f59e0b;
          border-radius: 50%;
          animation: parcelSpin 0.8s linear infinite;
          display: inline-block;
        }

        .courier-loader {
          width: 45px;
          height: 45px;
        }

        @keyframes parcelSpin {
          to {
            transform: rotate(360deg);
          }
        }

        .parcel-popup {
          border-radius: 15px !important;
          font-family: Arial, sans-serif !important;
        }

        .courier-subtitle {
          color: #777;
          font-size: 13px;
          margin-bottom: 16px;
        }

        /* COURIER PROFILES */

        .courier-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          text-align: center;
        }

        .courier-card {
          border: 1px solid #eee;
          border-radius: 11px;
          padding: 12px 10px;
          background: #fff;
          min-width: 0;
        }

        .courier-photo {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #f59e0b;
          background: #f3f3f3;
        }

        .courier-card h3 {
          font-size: 13px;
          margin: 8px 0 4px;
          color: #222;
        }

        .courier-rating {
          color: #555;
          font-size: 12px;
          margin: 4px 0 8px;
        }

        .delivery-info {
          color: #16834a;
          font-size: 12px;
          margin: 6px 0;
        }

        .courier-price {
          font-size: 17px;
          font-weight: 700;
          color: #d97706;
          margin: 8px 0;
        }

        .availability-label {
          font-size: 11px;
          line-height: 1.4;
          min-height: 28px;
          margin: 6px 0;
        }

        .availability-label.available {
          color: #16834a;
        }

        .availability-label.unavailable {
          color: #d94835;
          font-weight: 600;
        }

        .select-courier-btn {
          width: 100%;
          border: none;
          background: #f59e0b;
          color: #fff;
          padding: 9px 7px;
          border-radius: 7px;
          font-weight: 600;
          cursor: pointer;
          font-size: 12px;
        }

        .select-courier-btn:hover {
          background: #d97706;
        }

        .disabled-courier-btn {
          background: #999;
        }

        .disabled-courier-btn:hover {
          background: #777;
        }

        .access-flow { text-align: left; }
        .access-status-pill {
          display: flex; align-items: center; gap: 8px; width: fit-content;
          padding: 7px 11px; border-radius: 20px; background: #effaf3;
          color: #187443; font-size: 12px; font-weight: 600; margin-bottom: 14px;
        }
        .access-status-pill span {
          width: 7px; height: 7px; border-radius: 50%; background: #22a05a;
        }
        .access-selected-courier { margin: 12px 0 16px; }
        .access-fee-box {
          display: flex; justify-content: space-between; align-items: center;
          background: #fff8eb; border: 1px solid #fde2b5; border-radius: 9px;
          padding: 15px; margin: 15px 0;
        }
        .access-fee-box span { color: #555; font-size: 13px; }
        .access-fee-box strong { color: #d97706; font-size: 23px; }
        .access-copy {
          color: #555; font-size: 13px; line-height: 1.6;
          text-align: left; margin: 12px 0 16px;
        }
        .access-heading { text-align: center; margin: 12px 0 8px; color: #222; }
        .access-loader {
          width: 48px; height: 48px; margin: 8px auto 16px; border-radius: 50%;
          border: 4px solid #f1f1f1; border-top-color: #f59e0b;
          animation: parcelSpin 0.8s linear infinite;
        }
        .access-pending { text-align: center; padding: 8px 2px; }
        .do-not-refresh {
          margin: 14px 0 4px; padding: 11px 12px; border-radius: 8px;
          background: #fff8eb; color: #9a5b08; font-size: 12px;
          font-weight: 700; text-align: center;
        }
        .do-not-refresh span { display: inline-grid; place-items: center;
          width: 17px; height: 17px; border-radius: 50%; background: #f59e0b;
          color: #fff; margin-right: 5px; font-size: 11px; }
        .access-footnote { color: #777; font-size: 11px; margin-top: 12px; }
        /* PAYMENT PAGE */

        .payment-container {
          text-align: left;
        }

        .selected-courier {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px;
          background: #fff8eb;
          border-radius: 10px;
        }

        .selected-courier img {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          object-fit: cover;
        }

        .selected-courier h3 {
          margin: 3px 0;
          font-size: 15px;
          color: #222;
        }

        .selected-label {
          font-size: 12px;
          color: #777;
          margin: 0;
        }

        .selected-rating {
          font-size: 12px;
          margin: 3px 0;
        }

        .selected-delivery {
          color: #16834a;
          font-size: 12px;
          margin: 3px 0;
        }

        .selected-availability {
          color: #777;
          font-size: 11px;
          margin: 3px 0;
        }

        .payment-divider {
          height: 1px;
          background: #eee;
          margin: 18px 0;
        }

        .payment-instruction {
          color: #555;
          font-size: 14px;
          line-height: 1.5;
        }

        .amount-box {
          background: #fff8eb;
          padding: 15px;
          border-radius: 9px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 15px 0;
        }

        .amount-box span {
          color: #666;
          font-size: 13px;
        }

        .amount-box strong {
          color: #d97706;
          font-size: 21px;
        }

        .wallet-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .wallet-copy-box {
          display: flex;
          gap: 8px;
        }

        .wallet-copy-box input {
          flex: 1;
          min-width: 0;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 7px;
          font-size: 12px;
          background: #fafafa;
        }

        .wallet-copy-box button {
          border: none;
          border-radius: 7px;
          padding: 0 16px;
          background: #222;
          color: white;
          cursor: pointer;
        }

        .copy-status {
          color: #16834a;
          font-size: 12px;
          min-height: 15px;
          margin: 6px 0;
        }

        .countdown-box {
          background: #fff3f0;
          padding: 14px;
          text-align: center;
          border-radius: 9px;
          margin-top: 15px;
        }

        .countdown-box p {
          margin: 0 0 5px;
          color: #777;
          font-size: 12px;
        }

        .countdown-box strong {
          color: #d94835;
          font-size: 25px;
          letter-spacing: 2px;
        }

        .payment-note {
          color: #777;
          font-size: 12px;
          line-height: 1.5;
          margin: 15px 0;
        }

        .made-payment-btn {
          width: 100%;
          padding: 14px;
          background: #f59e0b;
          color: #fff;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .made-payment-btn:hover {
          background: #d97706;
        }

        @media (max-width: 480px) {
          .courier-grid {
            gap: 8px;
          }

          .courier-card {
            padding: 10px 6px;
          }

          .courier-photo {
            width: 54px;
            height: 54px;
          }

          .courier-card h3 {
            font-size: 11px;
          }

          .courier-price {
            font-size: 15px;
          }

          .select-courier-btn {
            font-size: 11px;
          }

          .wallet-copy-box {
            flex-direction: column;
          }

          .wallet-copy-box button {
            padding: 11px;
          }
        }
      `}</style>
    </>
  );
}
