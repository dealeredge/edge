"use client";

import "./App.css";

import { useState, useEffect } from "react";

export default function ExtensionPopup() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const checkStatus = () => {
      setIsReady(true);
    };

    checkStatus();
  }, []);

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
    </div>
  );
}
