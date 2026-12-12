/**
 * LeafVerity 2.0 – Bilingual Localization Module (English & অসমীয়া / Assamese)
 */

(function (global) {
  "use strict";

  const LV = (global.LeafVerity = global.LeafVerity || {});

  const DICT = {
    en: {
      brandName: "LeafVerity 2.0",
      brandTagline: "Affordable AI-Based Fine Leaf Count Scanner",
      protoPill: "Software Prototype • Assam Workflow",
      navDashboard: "Dashboard",
      navScanner: "Sample Scanner",
      navMultiframe: "Multi-Frame Capture",
      navCalibration: "Calibration Lab",
      navReceipt: "Challenge Receipt",
      navComparison: "Factory Comparison",
      navDataset: "Dataset Manager",
      navProfiles: "Regional Profiles",
      navMonitoring: "Technical Monitor",
      btnNewScan: "New Sample Scan",
      btnAnalyse: "Run Preprocessing & Analysis",
      btnSaveSample: "Save & Generate Receipt",
      btnPrintReceipt: "Print Receipt",
      btnDownloadPdf: "Download PDF (Print)",
      btnExportJson: "Export JSON",
      btnExportHtml: "Export HTML",
      btnExportCsv: "Export CSV",
      btnImportJson: "Import JSON",
      btnCalcComparison: "Calculate Comparison",
      btnAttachReceipt: "Attach to Receipt",
      btnTrainCal: "Train Calibration Model",
      btnResetCal: "Reset Calibration",
      lblSampleId: "Sample ID",
      lblGrowerName: "Grower Name",
      lblGardenLocation: "Garden Location",
      lblHarvestDate: "Harvest Date",
      lblSampleWeight: "Sample Weight (g)",
      lblRefClass: "Reference Class",
      lblThreshold: "Segmentation Threshold",
      dashHeroDesc: "Agricultural gravimetric-vision intelligence overview. Real user-entered records are stored separately from illustrative demonstration samples.",
      dashKpiProcessed: "User Samples Processed",
      dashKpiCal: "Calibration Samples",
      dashKpiClasses: "Reference Classes",
      dashKpiAvgWeight: "Avg. User Sample Weight",
      dashKpiCalStatus: "Model Calibration Status",
      rcptTitle: "CHALLENGE RECEIPT 2.0",
      rcptSubtitle: "LeafVerity Gravimetric-Vision Quality Record",
      rcptGrowerInfo: "Grower & Sample Details",
      rcptWeight: "Sample Weight",
      rcptClassMass: "Class-Wise Estimated Mass",
      rcptFlcStatus: "FLC Result / Provisional Status",
      rcptMethodology: "Calculation Methodology",
      rcptModelVer: "Model / Calibration Version",
      rcptFactoryComp: "Factory Comparison",
      rcptQrNote: "Scan QR or open local verification page (same browser profile only).",
      rcptDisclaimer: "Prototype Disclaimer: Image features and gravimetric estimates are software prototype outputs. Not validated physical load-cell, NIR, or Tocklai laboratory measurements.",
      classFine: "Fine leaf",
      classCoarse: "Coarse leaf",
      classSingle: "Single leaf",
      classTwoBud: "Two leaves and a bud",
      classStem: "Coarse leaf and stem"
    },
    as: {
      brandName: "লিফভেৰিটি ২.০",
      brandTagline: "ক্ষুদ্ৰ চাহ খেতিয়কৰ বাবে সুক্ষ্ম পাত গণনা স্কেনাৰ",
      protoPill: "চফ্টৱেৰ প্ৰট'টাইপ • অসম কৰ্মপ্ৰবাহ",
      navDashboard: "ডেশ্বব'ৰ্ড",
      navScanner: "নমুনা স্কেনাৰ",
      navMultiframe: "মাল্টি-ফ্ৰেম গ্ৰহণ",
      navCalibration: "কেলিব্ৰেচন লেব",
      navReceipt: "চেলেঞ্জ ৰচিদ",
      navComparison: "কাৰখানাৰ সৈতে তুলনা",
      navDataset: "ডাটাছেট মেনেজাৰ",
      navProfiles: "আঞ্চলিক প্ৰ'ফাইল",
      navMonitoring: "কাৰিকৰী নিৰীক্ষণ",
      btnNewScan: "নতুন নমুনা স্কেন",
      btnAnalyse: "প্ৰতিচ্ছবি বিশ্লেষণ কৰক",
      btnSaveSample: "সংৰক্ষণ আৰু ৰচিদ তৈয়াৰ কৰক",
      btnPrintReceipt: "ৰচিদ প্ৰিণ্ট কৰক",
      btnDownloadPdf: "PDF ডাউনলোড (প্ৰিণ্ট)",
      btnExportJson: "JSON ৰপ্তানি",
      btnExportHtml: "HTML ৰপ্তানি",
      btnExportCsv: "CSV ৰপ্তানি",
      btnImportJson: "JSON আমদানি",
      btnCalcComparison: "তুলনা গণনা কৰক",
      btnAttachReceipt: "ৰচিদত সংলগ্ন কৰক",
      btnTrainCal: "কেলিব্ৰেচন মডেল প্ৰশিক্ষণ",
      btnResetCal: "কেলিব্ৰেচন ৰিছেট",
      lblSampleId: "নমুনা নম্বৰ (ID)",
      lblGrowerName: "খেতিয়কৰ নাম",
      lblGardenLocation: "বাগিচাৰ স্থান",
      lblHarvestDate: "পাত তোলা তাৰিখ",
      lblSampleWeight: "নমুনাৰ ওজন (গ্ৰাম)",
      lblRefClass: "প্ৰসংগ শ্ৰেণী",
      lblThreshold: "বিভাজন সীমা (Threshold)",
      dashHeroDesc: "কৃষি গ্ৰেভিমেট্ৰিক-ভিজ্যুৱেল ডেশ্বব'ৰ্ড। ব্যৱহাৰকাৰীৰ প্ৰকৃত নমুনা আৰু প্ৰদৰ্শন নমুনা পৃথককৈ সংৰক্ষণ কৰা হৈছে।",
      dashKpiProcessed: "প্ৰক্ৰিয়াকৃত ব্যৱহাৰকাৰী নমুনা",
      dashKpiCal: "কেলিব্ৰেচন নমুনা",
      dashKpiClasses: "প্ৰসংগ শ্ৰেণী",
      dashKpiAvgWeight: "গড় নমুনা ওজন",
      dashKpiCalStatus: "মডেল কেলিব্ৰেচন স্থিতি",
      rcptTitle: "চেলেঞ্জ ৰচিদ ২.০",
      rcptSubtitle: "লিফভেৰিটি গ্ৰেভিমেট্ৰিক-ভিজ্যুৱেল গুণমান নথি",
      rcptGrowerInfo: "খেতিয়ক আৰু নমুনাৰ বিৱৰণ",
      rcptWeight: "নমুনাৰ ওজন",
      rcptClassMass: "শ্ৰেণী অনুসৰি আনুমানিক ভৰ",
      rcptFlcStatus: "FLC ফলাফল / অস্থায়ী স্থিতি",
      rcptMethodology: "গণনা পদ্ধতি",
      rcptModelVer: "মডেল / কেলিব্ৰেচন সংস্কৰণ",
      rcptFactoryComp: "কাৰখানাৰ মূল্যায়ন তুলনা",
      rcptQrNote: "QR স্কেন কৰক বা স্থানীয় সত্যাপন পৃষ্ঠা খোলক (কেৱল একে ব্ৰাউজাৰ প্ৰ'ফাইলত)।",
      rcptDisclaimer: "প্ৰট'টাইপ সতৰ্কবাণী: এই ফলাফল চফ্টৱেৰ প্ৰট'টাইপৰ পৰা উৎপন্ন। ই প্ৰকৃত লোড-চেল, NIR বা টোকলাই পৰীক্ষাগাৰৰ প্ৰমাণিত জোখ নহয়।",
      classFine: "কোমল পাত (Fine leaf)",
      classCoarse: "ডাঙৰ পাত (Coarse leaf)",
      classSingle: "এটা পাত (Single leaf)",
      classTwoBud: "দুটা পাত এটা কুঁহি",
      classStem: "ডাঙৰ পাত আৰু ঠাৰি"
    }
  };

  function t(key, lang) {
    const active = lang || (LV.Storage ? LV.Storage.getLanguage() : "en");
    return (DICT[active] && DICT[active][key]) || DICT.en[key] || key;
  }

  function translateClassName(cls, lang) {
    const map = {
      "Fine leaf": "classFine",
      "Coarse leaf": "classCoarse",
      "Single leaf": "classSingle",
      "Two leaves and a bud": "classTwoBud",
      "Coarse leaf and stem": "classStem"
    };
    const key = map[cls];
    return key ? t(key, lang) : cls;
  }

  function applyTranslations(lang) {
    const active = lang || (LV.Storage ? LV.Storage.getLanguage() : "en");
    document.documentElement.lang = active === "as" ? "as" : "en";
    document.body.classList.toggle("lang-as", active === "as");

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (key) {
        node.textContent = t(key, active);
      }
    });
  }

  LV.I18n = {
    t,
    translateClassName,
    applyTranslations
  };
})(window);

