"use client";

import "./App.css";

import { useState, useEffect } from "react";
import { hasUserConsent, setUserConsent } from "../../src/utils/storage";

export default function ExtensionPopup() {
  const [isReady, setIsReady] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      // Check if user has already accepted consent
      const hasConsent = await hasUserConsent();
      setShowConsent(!hasConsent);
      setConsentChecked(true);
      setIsReady(true);
    };

    checkStatus();
  }, []);

  const handleAcceptConsent = async () => {
    await setUserConsent(true);
    setShowConsent(false);
  };

  // Show loading state while checking consent
  if (!consentChecked) {
    return (
      <div className="extension-popup">
        <div className="popup-header">
          <div className="header-content">
            <div className="brand-section">
              <h1>DealerEdge Extension</h1>
              <p className="subtitle">Warranty Claim Automation</p>
            </div>
          </div>
        </div>
        <div className="popup-content loading-state">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Show consent dialog if not accepted
  if (showConsent) {
    return (
      <div className="extension-popup">
        <div className="popup-header">
          <div className="header-content">
            <div className="brand-section">
              <h1>DealerEdge Extension</h1>
              <p className="subtitle">Warranty Claim Automation</p>
            </div>
          </div>
        </div>
        <div className="popup-content">
          <div className="consent-dialog">
            <h2>Welcome to DealerEdge</h2>
            <div className="consent-text">
              <p>
                By using this extension, you agree to the following:
              </p>
              <ul>
                <li>Your OEM portal credentials are stored securely and encrypted</li>
                <li>Credentials are only used to automate claim submissions</li>
                <li>Data is processed in accordance with our privacy policy</li>
                <li>No personal data is shared with third parties</li>
              </ul>
              <p className="consent-note">
                You can review our full{" "}
                <a
                  href="https://app.dealeredge.io/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>{" "}
                for more details.
              </p>
            </div>
            <button className="consent-button" onClick={handleAcceptConsent}>
              I Agree - Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="extension-popup">
      <div className="popup-header">
        <div className="header-content">
          <div className="brand-section">
            <h1>DealerEdge Extension</h1>
            <p className="subtitle">Warranty Claim Automation</p>
          </div>
          <div className="status-indicator">
            <div
              className={`status-dot ${isReady ? "ready" : "not-ready"}`}
            ></div>
            <span>{isReady ? "Ready" : "Loading"}</span>
          </div>
        </div>
      </div>
      <div className="popup-content">
        <div className="workflow-section">
          <div className="workflow-list">
            <div className="workflow-item">
              <div className="step-indicator">
                <span className="step-number">1</span>
              </div>
              <div className="step-content">
                <h3>Initiate Claim</h3>
                <p>Click "Send" on warranty claim</p>
              </div>
            </div>
            <div className="workflow-item">
              <div className="step-indicator">
                <span className="step-number">2</span>
              </div>
              <div className="step-content">
                <h3>Portal Access</h3>
                <p>Extension opens OEM portal in popup</p>
              </div>
            </div>
            <div className="workflow-item">
              <div className="step-indicator">
                <span className="step-number">3</span>
              </div>
              <div className="step-content">
                <h3>Auto-Submit</h3>
                <p>Automatically fills and submits the claim</p>
              </div>
            </div>
            <div className="workflow-item">
              <div className="step-indicator">
                <span className="step-number">4</span>
              </div>
              <div className="step-content">
                <h3>Confirmation</h3>
                <p>Returns confirmation back to DealerEdge</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <footer className="privacy-footer">
        <a
          href="https://app.dealeredge.io/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          Privacy Policy
        </a>
      </footer>
    </div>
  );
}
