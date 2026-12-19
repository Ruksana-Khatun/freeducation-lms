import React from "react";
import certificateLogo from "../../Assets/Images/QuotesPersonalityImage/logo.webp";
import certificateSignature from "../../Assets/Images/certificate-signature.png";

const certificateBranding = {
  companyName: "FreeEducation",
  logo: certificateLogo,
  sealText: "FE",
  signatureImage: certificateSignature,
  signatoryName: "",
  signatoryTitle: "Authorized Signatory",
};

const CertificateArtwork = ({ certificate, artworkRef }) => {
  const issueDate = new Date(certificate.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="certificate-frame">
      <svg ref={artworkRef} className="certificate-sheet" viewBox="0 0 1200 848"
        xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Certificate of completion">
        <rect width="1200" height="848" fill="#fffdf6" />
        <g fill="#102a55">
          <path d="M0 0H276L0 205Z" />
          <path d="M1200 848H924L1200 643Z" />
        </g>
        <g fill="#244d89">
          <path d="M0 0H237L0 177Z" />
          <path d="M1200 848H963L1200 671Z" />
        </g>
        <g fill="#c6a354">
          <path d="M0 182L248 0H263L0 195Z" />
          <path d="M1200 666L952 848H937L1200 653Z" />
        </g>
        <rect x="25" y="25" width="1150" height="798" fill="none" stroke="#c6a354" strokeWidth="2" />
        <g textAnchor="middle" fill="#102a55">
          <image href={certificateBranding.logo} x="460" y="52" width="52" height="52" />
          <text x="655" y="88" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="30">
            {certificateBranding.companyName}
          </text>
          <text x="600" y="207" fontFamily="Georgia, serif" fontWeight="700" fontSize="81" letterSpacing="6">
            CERTIFICATE
          </text>
          <path d="M365 247H450M750 247H835" stroke="#c6a354" strokeWidth="2" />
          <text x="600" y="257" fontFamily="Arial, sans-serif" fontSize="27" letterSpacing="5" fill="#86651e">
            OF COMPLETION
          </text>
          <text x="600" y="335" fontFamily="Arial, sans-serif" fontSize="25" fill="#46556a">This certifies that</text>
          <text x="600" y="407" fontFamily="Georgia, serif" fontWeight="700" fontSize="55"
            textLength={certificate.learnerName.length > 28 ? 850 : undefined} lengthAdjust="spacingAndGlyphs">
            {certificate.learnerName}
          </text>
          <path d="M360 426H840" stroke="#c6a354" strokeWidth="2" />
          <text x="600" y="475" fontFamily="Arial, sans-serif" fontSize="25" fill="#46556a">
            has successfully completed the requirements for
          </text>
          <text x="600" y="527" fontFamily="Georgia, serif" fontWeight="700" fontSize="36"
            textLength={certificate.courseTitle.length > 40 ? 920 : undefined} lengthAdjust="spacingAndGlyphs">
            {certificate.courseTitle}
          </text>
          <path d="M170 696H410M790 696H1030" stroke="#c6a354" strokeWidth="2" />
          <text x="290" y="681" fontFamily="Arial, sans-serif" fontSize="23" fontWeight="700">{issueDate}</text>
          <text x="290" y="724" fontFamily="Arial, sans-serif" fontSize="19" fill="#46556a">Issue date</text>
          <circle cx="600" cy="665" r="43" fill="#f5e8bc" stroke="#a97e24" strokeWidth="3" />
          <circle cx="600" cy="665" r="35" fill="none" stroke="#a97e24" strokeWidth="1" />
          <text x="600" y="675" fontFamily="Georgia, serif" fontSize="27" fontWeight="700" fill="#86651e">
            {certificateBranding.sealText}
          </text>
          {certificateBranding.signatureImage && (
            <image href={certificateBranding.signatureImage} x="805" y="625" width="210" height="60" />
          )}
          <text x="910" y="681" fontFamily="Arial, sans-serif" fontSize="23" fontWeight="700">
            {certificateBranding.signatoryName}
          </text>
          <text x="910" y="724" fontFamily="Arial, sans-serif" fontSize="19" fill="#46556a">
            {certificateBranding.signatoryTitle}
          </text>
          <text x="600" y="786" fontFamily="Arial, sans-serif" fontSize="16" fill="#596578">
            Certificate ID · {certificate._id}
          </text>
        </g>
      </svg>
    </div>
  );
};

export default CertificateArtwork;
