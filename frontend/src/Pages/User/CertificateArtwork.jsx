import React from "react";
import certificateLogo from "../../Assets/Images/QuotesPersonalityImage/logo.webp";

const certificateBranding = {
  companyName: "FreeEducation",
  logo: certificateLogo,
  sealText: "FE",
  signatureImage: "",
  signatoryName: "",
  signatoryTitle: "Authorized Signatory",
};

const CertificateArtwork = ({ certificate }) => {
  const issueDate = new Date(certificate.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="certificate-frame">
      <article className="certificate-sheet" aria-label="Certificate of completion">
        <svg className="certificate-corner certificate-corner-top" viewBox="0 0 300 220" aria-hidden="true">
          <path d="M0 0H300L0 220Z" fill="#102a55" />
          <path d="M0 0H258L0 190Z" fill="#244d89" />
          <path d="M0 182L248 0H263L0 195Z" fill="#c6a354" />
          <path d="M0 206L282 0H289L0 213Z" fill="#e2ca86" />
        </svg>
        <svg className="certificate-corner certificate-corner-bottom" viewBox="0 0 300 220" aria-hidden="true">
          <path d="M0 0H300L0 220Z" fill="#102a55" />
          <path d="M0 0H258L0 190Z" fill="#244d89" />
          <path d="M0 182L248 0H263L0 195Z" fill="#c6a354" />
          <path d="M0 206L282 0H289L0 213Z" fill="#e2ca86" />
        </svg>

        <div className="certificate-content">
          <div className="certificate-brand">
            <img src={certificateBranding.logo} alt="" />
            <span>{certificateBranding.companyName}</span>
          </div>
          <div className="certificate-heading">
            <p className="certificate-title">Certificate</p>
            <p className="certificate-subtitle"><span />Of Completion<span /></p>
          </div>
          <div className="certificate-recipient">
            <p>This certifies that</p>
            <h2>{certificate.learnerName}</h2>
            <p>has successfully completed the requirements for</p>
            <h3>{certificate.courseTitle}</h3>
          </div>
          <div className="certificate-details">
            <div className="certificate-detail">
              <strong>{issueDate}</strong>
              <span>Issue date</span>
            </div>
            <div className="certificate-seal" aria-label="Course completion seal">
              <span>{certificateBranding.sealText}</span>
            </div>
            <div className="certificate-detail">
              <strong>
                {certificateBranding.signatureImage && <img src={certificateBranding.signatureImage} alt="" />}
                {certificateBranding.signatoryName || "\u00a0"}
              </strong>
              <span>{certificateBranding.signatoryTitle}</span>
            </div>
          </div>
          <p className="certificate-id">Certificate ID · {certificate._id}</p>
        </div>
      </article>
    </div>
  );
};

export default CertificateArtwork;
