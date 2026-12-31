import React from "react";
import { Composition } from "remotion";
// import { MyComposition } from "./Composition";
// import {
//   CP_SCENE_DURATIONS,
//   CP_TOTAL_DURATION,
//   MainVideo,
// } from "./videos/01-cp-moheftech/MainVideo";
// import { Scene1Home } from "./videos/01-cp-moheftech/Scene1Home";
// import { Scene2Services } from "./videos/01-cp-moheftech/Scene2Services";
// import { Scene3SearchModal } from "./videos/01-cp-moheftech/Scene3SearchModal";
// import { Scene4TrustProcess } from "./videos/01-cp-moheftech/Scene4TrustProcess";
// import { Scene5ContactCTA } from "./videos/01-cp-moheftech/Scene5ContactCTA";
// import { IsoPromoScene } from "./IsoPromoScene";
// import { Scene1_Hook } from "./videos/02-promo-ruang3d/Scene1_Hook";
// import { Scene2_Layout } from "./videos/02-promo-ruang3d/Scene2_Layout";
// import { Scene3_Lighting } from "./videos/02-promo-ruang3d/Scene3_Lighting";
// import { Scene4_CTA } from "./videos/02-promo-ruang3d/Scene4_CTA";
// import { PromoRuang3DVideo } from "./videos/02-promo-ruang3d/PromoRuang3DVideo";
// import { SCENE_DURATIONS, TOTAL_DURATION } from "./videos/02-promo-ruang3d/lib/constants";
// import {
//   FPS as MT_V2_FPS,
//   HEIGHT as MT_V2_HEIGHT,
//   TOTAL_FRAMES as MT_V2_TOTAL_FRAMES,
//   WIDTH as MT_V2_WIDTH,
// } from "./Compositions/MohefTechV2/constants";
// import { MohefTechV2 } from "./Compositions/MohefTechV2/MohefTechV2";
// import {
//   EP1_DURATIONS,
//   EP1_FPS,
//   EP1_HEIGHT,
//   EP1_WIDTH,
// } from "./videos/03-ep1-kelistrikan/constants";
// import { Scene1HookXRay } from "./videos/03-ep1-kelistrikan/Scene1HookXRay";
// import { Scene2FondasiDaya } from "./videos/03-ep1-kelistrikan/Scene2FondasiDaya";
// import { Scene3Stopkontak } from "./videos/03-ep1-kelistrikan/Scene3Stopkontak";
// import { Scene4ProteksiUPS } from "./videos/03-ep1-kelistrikan/Scene4ProteksiUPS";
// import { Scene5ManajemenKabel } from "./videos/03-ep1-kelistrikan/Scene5ManajemenKabel";
// import {
//   EP1_TOTAL_DURATION,
//   Ep1KelistrikanFull,
// } from "./videos/03-ep1-kelistrikan/Ep1KelistrikanFull";
// import {
//   KOMPUTER_LEMOT_FPS,
//   KOMPUTER_LEMOT_HEIGHT,
//   KOMPUTER_LEMOT_S1_DURATION,
//   KOMPUTER_LEMOT_WIDTH,
//   Scene1HookKasir,
// } from "./videos/04-komputer-lemot/Scene1HookKasir";
// import {
//   KOMPUTER_LEMOT_S2_DURATION,
//   KOMPUTER_LEMOT_S2_FPS,
//   KOMPUTER_LEMOT_S2_HEIGHT,
//   KOMPUTER_LEMOT_S2_WIDTH,
//   Scene2MasalahKasir,
// } from "./videos/04-komputer-lemot/Scene2MasalahKasir";
// import {
//   KOMPUTER_LEMOT_S3_DURATION,
//   KOMPUTER_LEMOT_S3_FPS,
//   KOMPUTER_LEMOT_S3_HEIGHT,
//   KOMPUTER_LEMOT_S3_WIDTH,
//   Scene3AkarMasalah,
// } from "./videos/04-komputer-lemot/Scene3AkarMasalah";
// import {
//   KOMPUTER_LEMOT_S4_DURATION,
//   KOMPUTER_LEMOT_S4_FPS,
//   KOMPUTER_LEMOT_S4_HEIGHT,
//   KOMPUTER_LEMOT_S4_WIDTH,
//   Scene4PerawatanHasil,
// } from "./videos/04-komputer-lemot/Scene4PerawatanHasil";
// import {
//   KOMPUTER_LEMOT_S5_DURATION,
//   KOMPUTER_LEMOT_S5_FPS,
//   KOMPUTER_LEMOT_S5_HEIGHT,
//   KOMPUTER_LEMOT_S5_WIDTH,
//   Scene5TanyaPenonton,
// } from "./videos/04-komputer-lemot/Scene5TanyaPenonton";
// import {
//   KOMPUTER_LEMOT_S6_DURATION,
//   KOMPUTER_LEMOT_S6_FPS,
//   KOMPUTER_LEMOT_S6_HEIGHT,
//   KOMPUTER_LEMOT_S6_WIDTH,
//   Scene6CtaEndCard,
// } from "./videos/04-komputer-lemot/Scene6CtaEndCard";
// import {
//   KOMPUTER_LEMOT_FULL_DURATION,
//   KOMPUTER_LEMOT_FULL_FPS,
//   KOMPUTER_LEMOT_FULL_HEIGHT,
//   KOMPUTER_LEMOT_FULL_WIDTH,
//   KomputerLemotFull,
// } from "./videos/04-komputer-lemot/KomputerLemotFull";
// import {
//   PC_VS_TAB_FPS,
//   PC_VS_TAB_HEIGHT,
//   PC_VS_TAB_S1_DURATION,
//   PC_VS_TAB_WIDTH,
// } from "./videos/05-pc-vs-tablet/constants";
// import { Scene1OpeningVs } from "./videos/05-pc-vs-tablet/Scene1OpeningVs";
// import { PC_VS_TAB_S2_DURATION } from "./videos/05-pc-vs-tablet/scene2Constants";
// import { Scene2Rounds12 } from "./videos/05-pc-vs-tablet/Scene2Rounds12";
// import { PC_VS_TAB_S3_DURATION } from "./videos/05-pc-vs-tablet/scene3Constants";
// import { Scene3Rounds34 } from "./videos/05-pc-vs-tablet/Scene3Rounds34";
// import { PC_VS_TAB_S4_DURATION } from "./videos/05-pc-vs-tablet/scene4Constants";
// import { Scene4Round5Conclusion } from "./videos/05-pc-vs-tablet/Scene4Round5Conclusion";
// import { PC_VS_TAB_S5_DURATION } from "./videos/05-pc-vs-tablet/scene5Constants";
// import { Scene5ClosingCta } from "./videos/05-pc-vs-tablet/Scene5ClosingCta";
// import {
//   PC_VS_TAB_FULL_DURATION,
//   PC_VS_TAB_FULL_FPS,
//   PC_VS_TAB_FULL_HEIGHT,
//   PC_VS_TAB_FULL_WIDTH,
//   PcVsTabletFull,
// } from "./videos/05-pc-vs-tablet/PcVsTabletFull";
// import { TestIsoLowPolyShop } from "./videos/test-iso-lowpoly/TestIsoLowPolyShop";
// import {
//   TEST_ISO_DURATION,
//   TEST_ISO_FPS,
//   TEST_ISO_HEIGHT,
//   TEST_ISO_WIDTH,
// } from "./videos/test-iso-lowpoly/palette";
// import { Scene1WebVsIgWa } from "./videos/06-website-vs-igwa/Scene1WebVsIgWa";
// import {
//   FPS as WEB_IGWA_FPS,
//   HEIGHT as WEB_IGWA_HEIGHT,
//   S1_DURATION as WEB_IGWA_S1_DURATION,
//   WIDTH as WEB_IGWA_WIDTH,
// } from "./videos/06-website-vs-igwa/scene1Timeline";
// import { Scene2WebVsIgWa } from "./videos/06-website-vs-igwa/Scene2WebVsIgWa";
// import { S2_DURATION as WEB_IGWA_S2_DURATION } from "./videos/06-website-vs-igwa/scene2Timeline";
// import { Scene3WebVsIgWa } from "./videos/06-website-vs-igwa/Scene3WebVsIgWa";
// import { S3_DURATION as WEB_IGWA_S3_DURATION } from "./videos/06-website-vs-igwa/scene3Timeline";
// import { Scene4WebVsIgWa } from "./videos/06-website-vs-igwa/Scene4WebVsIgWa";
// import { S4_DURATION as WEB_IGWA_S4_DURATION } from "./videos/06-website-vs-igwa/scene4Timeline";
// import { Scene5WebVsIgWa } from "./videos/06-website-vs-igwa/Scene5WebVsIgWa";
// import { S5_DURATION as WEB_IGWA_S5_DURATION } from "./videos/06-website-vs-igwa/scene5Timeline";
// import {
//   WEB_IGWA_FULL_DURATION,
//   WEB_IGWA_FULL_FPS,
//   WEB_IGWA_FULL_HEIGHT,
//   WEB_IGWA_FULL_WIDTH,
//   WebsiteVsIgWaFull,
// } from "./videos/06-website-vs-igwa/WebsiteVsIgWaFull";
// import {
//   LINMOH_FULL_DURATION,
//   LINMOH_FULL_FPS,
//   LINMOH_FULL_HEIGHT,
//   LINMOH_FULL_WIDTH,
//   LinMohFull,
// } from "./videos/07-linmoh/LinMohFull";
// import { Scene1Hook } from "./videos/07-linmoh/Scene1Hook";
// import { Scene2Repetition } from "./videos/07-linmoh/Scene2Repetition";
// import { Scene3Pairing } from "./videos/07-linmoh/Scene3Pairing";
// import { Scene4Transfer } from "./videos/07-linmoh/Scene4Transfer";
// import { Scene5Clipboard } from "./videos/07-linmoh/Scene5Clipboard";
// import { Scene6EndCard } from "./videos/07-linmoh/Scene6EndCard";
// import {
//   LINMOH_DURATIONS,
//   LINMOH_FPS,
//   LINMOH_HEIGHT,
//   LINMOH_WIDTH,
// } from "./videos/07-linmoh/timeline";
// import {
//   CYBER_FPS,
//   CYBER_FULL_DURATION,
//   CYBER_HEIGHT,
//   // CYBER_S1_DURATION,
//   // CYBER_S2_DURATION,
//   // CYBER_S3_DURATION,
//   // CYBER_S4_DURATION,
//   // CYBER_S5_DURATION,
//   CYBER_WIDTH,
//   CyberSecurityFull,
//   // Scene1PasswordSama,
//   // Scene2AkunBocor,
//   // Scene3SistemSendiri,
//   // Scene4NilaiJual,
//   // Scene5Cta,
// } from "./videos/08-cyber-security";
// import {
//   CCTV_FPS,
//   CCTV_FULL_DURATION,
//   CCTV_HEIGHT,
//   // CCTV_S1_DURATION,
//   // CCTV_S2_DURATION,
//   // CCTV_S3_DURATION,
//   // CCTV_S4_DURATION,
//   // CCTV_S5_DURATION,
//   CCTV_WIDTH,
//   CctvFull,
//   // Scene1OpeningShop,
//   // Scene2NightBlindSpots,
//   // Scene3CctvCoverage,
//   // Scene4SellingValue,
//   // Scene5ClosingCta,
// } from "./videos/09-cctv";
// import {
//   CCTV_CMP_FPS,
//   CCTV_CMP_HEIGHT,
//   CCTV_CMP_S1_DURATION,
//   CCTV_CMP_S2_DURATION,
//   CCTV_CMP_S3_DURATION,
//   CCTV_CMP_S4_DURATION,
//   CCTV_CMP_S5_DURATION,
//   CCTV_CMP_WIDTH,
//   Scene1KabelVsTanpaKabel,
//   Scene2KabelVsTanpaKabel,
//   Scene3KabelVsTanpaKabel,
//   Scene4KabelVsTanpaKabel,
//   Scene5KabelVsTanpaKabel,
// } from "./videos/10-cctv-kabel-vs-tanpa-kabel";
// import {
//   CCTV_HILANG_FPS,
//   CCTV_HILANG_FULL_DURATION,
//   CCTV_HILANG_HEIGHT,
//   CCTV_HILANG_S1_DURATION,
//   CCTV_HILANG_S2_DURATION,
//   CCTV_HILANG_S3_DURATION,
//   CCTV_HILANG_S4_DURATION,
//   CCTV_HILANG_S5_DURATION,
//   CCTV_HILANG_WIDTH,
//   RekamanCctvHilangFull,
//   Scene1RekamanHilang,
//   Scene2RekamanHilang,
//   Scene3RekamanHilang,
//   Scene4RekamanHilang,
//   Scene5RekamanHilang,
// } from "./videos/11-cctv-rekaman-hilang";
// import {
//   RENTAL_PS_FPS,
//   RENTAL_PS_FULL_DURATION,
//   RENTAL_PS_HEIGHT,
//   RENTAL_PS_S1_DURATION,
//   RENTAL_PS_S2_DURATION,
//   RENTAL_PS_S3_DURATION,
//   RENTAL_PS_S4_DURATION,
//   RENTAL_PS_S5_DURATION,
//   RENTAL_PS_WIDTH,
//   RentalPsBookingFull,
//   Scene1RentalPsBooking,
//   Scene2RentalPsBooking,
//   Scene3RentalPsBooking,
//   Scene4RentalPsBooking,
//   Scene5RentalPsBooking,
// } from "./videos/12-rental-ps-booking";
// import {
//   JAGONELITI_FPS,
//   JAGONELITI_FULL_DURATION,
//   JAGONELITI_HEIGHT,
//   JAGONELITI_S1_DURATION,
//   JAGONELITI_S2_DURATION,
//   JAGONELITI_S3_DURATION,
//   JAGONELITI_S4_DURATION,
//   JAGONELITI_S5_DURATION,
//   JAGONELITI_S6_DURATION,
//   JAGONELITI_WIDTH,
//   JagoNelitiMendeleyFull,
//   Scene1MendeleyHook,
//   Scene2MendeleyInstall,
//   Scene3MendeleyAddEntry,
//   Scene4MendeleyCite,
//   Scene5MendeleyInsert,
//   Scene6MendeleyBibliography,
// } from "./videos/13-jagoneliti-mendeley";
import {
  JadwalSholatMasjidFull,
  MASJID_FPS,
  MASJID_FULL_DURATION,
  MASJID_HEIGHT,
  MASJID_S1_DURATION,
  MASJID_S2_DURATION,
  MASJID_S3_DURATION,
  MASJID_S4_DURATION,
  MASJID_S5_DURATION,
  MASJID_WIDTH,
  Scene1JadwalSholatMasjid,
  Scene2JadwalSholatMasjid,
  Scene3JadwalSholatMasjid,
  Scene4JadwalSholatMasjid,
  Scene5JadwalSholatMasjid,
} from "./videos/14-jadwal-sholat-masjid";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/*
      <Composition
        id="CpMohefTech"
        component={MainVideo}
        durationInFrames={CP_TOTAL_DURATION}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CpMohefTech-Scene1"
        component={Scene1Home}
        durationInFrames={CP_SCENE_DURATIONS.home}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CpMohefTech-Scene2"
        component={Scene2Services}
        durationInFrames={CP_SCENE_DURATIONS.services}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CpMohefTech-Scene3"
        component={Scene3SearchModal}
        durationInFrames={CP_SCENE_DURATIONS.searchModal}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CpMohefTech-Scene4"
        component={Scene4TrustProcess}
        durationInFrames={CP_SCENE_DURATIONS.trustProcess}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CpMohefTech-Scene5"
        component={Scene5ContactCTA}
        durationInFrames={CP_SCENE_DURATIONS.contactCta}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="IsoPromo"
        component={IsoPromoScene}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PromoRuang3D-Scene1"
        component={Scene1_Hook}
        durationInFrames={SCENE_DURATIONS.hook}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PromoRuang3D-Scene2"
        component={Scene2_Layout}
        durationInFrames={SCENE_DURATIONS.layout}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PromoRuang3D-Scene3"
        component={Scene3_Lighting}
        durationInFrames={SCENE_DURATIONS.lighting}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PromoRuang3D-Scene4"
        component={Scene4_CTA}
        durationInFrames={SCENE_DURATIONS.cta}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PromoRuang3D-Full"
        component={PromoRuang3DVideo}
        durationInFrames={TOTAL_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MohefTechV2"
        component={MohefTechV2}
        durationInFrames={MT_V2_TOTAL_FRAMES}
        fps={MT_V2_FPS}
        width={MT_V2_WIDTH}
        height={MT_V2_HEIGHT}
      />
      <Composition
        id="Ep1-Scene1"
        component={Scene1HookXRay}
        durationInFrames={EP1_DURATIONS.scene1}
        fps={EP1_FPS}
        width={EP1_WIDTH}
        height={EP1_HEIGHT}
      />
      <Composition
        id="Ep1-Scene2"
        component={Scene2FondasiDaya}
        durationInFrames={EP1_DURATIONS.scene2}
        fps={EP1_FPS}
        width={EP1_WIDTH}
        height={EP1_HEIGHT}
      />
      <Composition
        id="Ep1-Scene3"
        component={Scene3Stopkontak}
        durationInFrames={EP1_DURATIONS.scene3}
        fps={EP1_FPS}
        width={EP1_WIDTH}
        height={EP1_HEIGHT}
      />
      <Composition
        id="Ep1-Scene4"
        component={Scene4ProteksiUPS}
        durationInFrames={EP1_DURATIONS.scene4}
        fps={EP1_FPS}
        width={EP1_WIDTH}
        height={EP1_HEIGHT}
      />
      <Composition
        id="Ep1-Scene5"
        component={Scene5ManajemenKabel}
        durationInFrames={EP1_DURATIONS.scene5}
        fps={EP1_FPS}
        width={EP1_WIDTH}
        height={EP1_HEIGHT}
      />
      <Composition
        id="Ep1Kelistrikan-Full"
        component={Ep1KelistrikanFull}
        durationInFrames={EP1_TOTAL_DURATION}
        fps={EP1_FPS}
        width={EP1_WIDTH}
        height={EP1_HEIGHT}
      />
      <Composition
        id="KomputerLemot-Scene1"
        component={Scene1HookKasir}
        durationInFrames={KOMPUTER_LEMOT_S1_DURATION}
        fps={KOMPUTER_LEMOT_FPS}
        width={KOMPUTER_LEMOT_WIDTH}
        height={KOMPUTER_LEMOT_HEIGHT}
      />
      <Composition
        id="KomputerLemot-Scene2"
        component={Scene2MasalahKasir}
        durationInFrames={KOMPUTER_LEMOT_S2_DURATION}
        fps={KOMPUTER_LEMOT_S2_FPS}
        width={KOMPUTER_LEMOT_S2_WIDTH}
        height={KOMPUTER_LEMOT_S2_HEIGHT}
      />
      <Composition
        id="KomputerLemot-Scene3"
        component={Scene3AkarMasalah}
        durationInFrames={KOMPUTER_LEMOT_S3_DURATION}
        fps={KOMPUTER_LEMOT_S3_FPS}
        width={KOMPUTER_LEMOT_S3_WIDTH}
        height={KOMPUTER_LEMOT_S3_HEIGHT}
      />
      <Composition
        id="KomputerLemot-Scene4"
        component={Scene4PerawatanHasil}
        durationInFrames={KOMPUTER_LEMOT_S4_DURATION}
        fps={KOMPUTER_LEMOT_S4_FPS}
        width={KOMPUTER_LEMOT_S4_WIDTH}
        height={KOMPUTER_LEMOT_S4_HEIGHT}
      />
      <Composition
        id="KomputerLemot-Scene5"
        component={Scene5TanyaPenonton}
        durationInFrames={KOMPUTER_LEMOT_S5_DURATION}
        fps={KOMPUTER_LEMOT_S5_FPS}
        width={KOMPUTER_LEMOT_S5_WIDTH}
        height={KOMPUTER_LEMOT_S5_HEIGHT}
      />
      <Composition
        id="KomputerLemot-Scene6"
        component={Scene6CtaEndCard}
        durationInFrames={KOMPUTER_LEMOT_S6_DURATION}
        fps={KOMPUTER_LEMOT_S6_FPS}
        width={KOMPUTER_LEMOT_S6_WIDTH}
        height={KOMPUTER_LEMOT_S6_HEIGHT}
      />
      <Composition
        id="KomputerLemot-Full"
        component={KomputerLemotFull}
        durationInFrames={KOMPUTER_LEMOT_FULL_DURATION}
        fps={KOMPUTER_LEMOT_FULL_FPS}
        width={KOMPUTER_LEMOT_FULL_WIDTH}
        height={KOMPUTER_LEMOT_FULL_HEIGHT}
      />
      <Composition
        id="PcVsTablet-Scene1"
        component={Scene1OpeningVs}
        durationInFrames={PC_VS_TAB_S1_DURATION}
        fps={PC_VS_TAB_FPS}
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
      />
      <Composition
        id="PcVsTablet-Scene2"
        component={Scene2Rounds12}
        durationInFrames={PC_VS_TAB_S2_DURATION}
        fps={PC_VS_TAB_FPS}
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
      />
      <Composition
        id="PcVsTablet-Scene3"
        component={Scene3Rounds34}
        durationInFrames={PC_VS_TAB_S3_DURATION}
        fps={PC_VS_TAB_FPS}
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
      />
      <Composition
        id="PcVsTablet-Scene4"
        component={Scene4Round5Conclusion}
        durationInFrames={PC_VS_TAB_S4_DURATION}
        fps={PC_VS_TAB_FPS}
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
      />
      <Composition
        id="PcVsTablet-Scene5"
        component={Scene5ClosingCta}
        durationInFrames={PC_VS_TAB_S5_DURATION}
        fps={PC_VS_TAB_FPS}
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
      />
      <Composition
        id="PcVsTablet-Full"
        component={PcVsTabletFull}
        durationInFrames={PC_VS_TAB_FULL_DURATION}
        fps={PC_VS_TAB_FULL_FPS}
        width={PC_VS_TAB_FULL_WIDTH}
        height={PC_VS_TAB_FULL_HEIGHT}
      />
      <Composition
        id="TestIsoLowPolyShop"
        component={TestIsoLowPolyShop}
        durationInFrames={TEST_ISO_DURATION}
        fps={TEST_ISO_FPS}
        width={TEST_ISO_WIDTH}
        height={TEST_ISO_HEIGHT}
      />
      <Composition
        id="WebsiteVsIgWa-Scene1"
        component={Scene1WebVsIgWa}
        durationInFrames={WEB_IGWA_S1_DURATION}
        fps={WEB_IGWA_FPS}
        width={WEB_IGWA_WIDTH}
        height={WEB_IGWA_HEIGHT}
      />
      <Composition
        id="WebsiteVsIgWa-Scene2"
        component={Scene2WebVsIgWa}
        durationInFrames={WEB_IGWA_S2_DURATION}
        fps={WEB_IGWA_FPS}
        width={WEB_IGWA_WIDTH}
        height={WEB_IGWA_HEIGHT}
      />
      <Composition
        id="WebsiteVsIgWa-Scene3"
        component={Scene3WebVsIgWa}
        durationInFrames={WEB_IGWA_S3_DURATION}
        fps={WEB_IGWA_FPS}
        width={WEB_IGWA_WIDTH}
        height={WEB_IGWA_HEIGHT}
      />
      <Composition
        id="WebsiteVsIgWa-Scene4"
        component={Scene4WebVsIgWa}
        durationInFrames={WEB_IGWA_S4_DURATION}
        fps={WEB_IGWA_FPS}
        width={WEB_IGWA_WIDTH}
        height={WEB_IGWA_HEIGHT}
      />
      <Composition
        id="WebsiteVsIgWa-Scene5"
        component={Scene5WebVsIgWa}
        durationInFrames={WEB_IGWA_S5_DURATION}
        fps={WEB_IGWA_FPS}
        width={WEB_IGWA_WIDTH}
        height={WEB_IGWA_HEIGHT}
      />
      <Composition
        id="WebsiteVsIgWa-Full"
        component={WebsiteVsIgWaFull}
        durationInFrames={WEB_IGWA_FULL_DURATION}
        fps={WEB_IGWA_FULL_FPS}
        width={WEB_IGWA_FULL_WIDTH}
        height={WEB_IGWA_FULL_HEIGHT}
      />
      */}
      {/*
      <Composition
        id="LinMoh-Full"
        component={LinMohFull}
        durationInFrames={LINMOH_FULL_DURATION}
        fps={LINMOH_FULL_FPS}
        width={LINMOH_FULL_WIDTH}
        height={LINMOH_FULL_HEIGHT}
      />
      <Composition
        id="LinMoh-Scene1"
        component={Scene1Hook}
        durationInFrames={LINMOH_DURATIONS.s1}
        fps={LINMOH_FPS}
        width={LINMOH_WIDTH}
        height={LINMOH_HEIGHT}
      />
      <Composition
        id="LinMoh-Scene2"
        component={Scene2Repetition}
        durationInFrames={LINMOH_DURATIONS.s2}
        fps={LINMOH_FPS}
        width={LINMOH_WIDTH}
        height={LINMOH_HEIGHT}
      />
      <Composition
        id="LinMoh-Scene3"
        component={Scene3Pairing}
        durationInFrames={LINMOH_DURATIONS.s3}
        fps={LINMOH_FPS}
        width={LINMOH_WIDTH}
        height={LINMOH_HEIGHT}
      />
      <Composition
        id="LinMoh-Scene4"
        component={Scene4Transfer}
        durationInFrames={LINMOH_DURATIONS.s4}
        fps={LINMOH_FPS}
        width={LINMOH_WIDTH}
        height={LINMOH_HEIGHT}
      />
      <Composition
        id="LinMoh-Scene5"
        component={Scene5Clipboard}
        durationInFrames={LINMOH_DURATIONS.s5}
        fps={LINMOH_FPS}
        width={LINMOH_WIDTH}
        height={LINMOH_HEIGHT}
      />
      <Composition
        id="LinMoh-Scene6"
        component={Scene6EndCard}
        durationInFrames={LINMOH_DURATIONS.s6}
        fps={LINMOH_FPS}
        width={LINMOH_WIDTH}
        height={LINMOH_HEIGHT}
      />
      */}
      {/*
      <Composition
        id="CyberSecurity-Scene1"
        component={Scene1PasswordSama}
        durationInFrames={CYBER_S1_DURATION}
        fps={CYBER_FPS}
        width={CYBER_WIDTH}
        height={CYBER_HEIGHT}
      />
      <Composition
        id="CyberSecurity-Scene2"
        component={Scene2AkunBocor}
        durationInFrames={CYBER_S2_DURATION}
        fps={CYBER_FPS}
        width={CYBER_WIDTH}
        height={CYBER_HEIGHT}
      />
      <Composition
        id="CyberSecurity-Scene3"
        component={Scene3SistemSendiri}
        durationInFrames={CYBER_S3_DURATION}
        fps={CYBER_FPS}
        width={CYBER_WIDTH}
        height={CYBER_HEIGHT}
      />
      <Composition
        id="CyberSecurity-Scene4"
        component={Scene4NilaiJual}
        durationInFrames={CYBER_S4_DURATION}
        fps={CYBER_FPS}
        width={CYBER_WIDTH}
        height={CYBER_HEIGHT}
      />
      <Composition
        id="CyberSecurity-Scene5"
        component={Scene5Cta}
        durationInFrames={CYBER_S5_DURATION}
        fps={CYBER_FPS}
        width={CYBER_WIDTH}
        height={CYBER_HEIGHT}
      />
      */}
      {/*
      <Composition
        id="CyberSecurity-Full"
        component={CyberSecurityFull}
        durationInFrames={CYBER_FULL_DURATION}
        fps={CYBER_FPS}
        width={CYBER_WIDTH}
        height={CYBER_HEIGHT}
      />
      */}
      {/*
      <Composition
        id="Cctv-Scene1"
        component={Scene1OpeningShop}
        durationInFrames={CCTV_S1_DURATION}
        fps={CCTV_FPS}
        width={CCTV_WIDTH}
        height={CCTV_HEIGHT}
      />
      <Composition
        id="Cctv-Scene2"
        component={Scene2NightBlindSpots}
        durationInFrames={CCTV_S2_DURATION}
        fps={CCTV_FPS}
        width={CCTV_WIDTH}
        height={CCTV_HEIGHT}
      />
      <Composition
        id="Cctv-Scene3"
        component={Scene3CctvCoverage}
        durationInFrames={CCTV_S3_DURATION}
        fps={CCTV_FPS}
        width={CCTV_WIDTH}
        height={CCTV_HEIGHT}
      />
      <Composition
        id="Cctv-Scene4"
        component={Scene4SellingValue}
        durationInFrames={CCTV_S4_DURATION}
        fps={CCTV_FPS}
        width={CCTV_WIDTH}
        height={CCTV_HEIGHT}
      />
      <Composition
        id="Cctv-Scene5"
        component={Scene5ClosingCta}
        durationInFrames={CCTV_S5_DURATION}
        fps={CCTV_FPS}
        width={CCTV_WIDTH}
        height={CCTV_HEIGHT}
      />
      */}
      {/*
      <Composition
        id="Cctv-Full"
        component={CctvFull}
        durationInFrames={CCTV_FULL_DURATION}
        fps={CCTV_FPS}
        width={CCTV_WIDTH}
        height={CCTV_HEIGHT}
      />
      */}
      {/*
      <Composition
        id="CctvKabelVsTanpaKabel-Scene1"
        component={Scene1KabelVsTanpaKabel}
        durationInFrames={CCTV_CMP_S1_DURATION}
        fps={CCTV_CMP_FPS}
        width={CCTV_CMP_WIDTH}
        height={CCTV_CMP_HEIGHT}
      />
      <Composition
        id="CctvKabelVsTanpaKabel-Scene2"
        component={Scene2KabelVsTanpaKabel}
        durationInFrames={CCTV_CMP_S2_DURATION}
        fps={CCTV_CMP_FPS}
        width={CCTV_CMP_WIDTH}
        height={CCTV_CMP_HEIGHT}
      />
      <Composition
        id="CctvKabelVsTanpaKabel-Scene3"
        component={Scene3KabelVsTanpaKabel}
        durationInFrames={CCTV_CMP_S3_DURATION}
        fps={CCTV_CMP_FPS}
        width={CCTV_CMP_WIDTH}
        height={CCTV_CMP_HEIGHT}
      />
      <Composition
        id="CctvKabelVsTanpaKabel-Scene4"
        component={Scene4KabelVsTanpaKabel}
        durationInFrames={CCTV_CMP_S4_DURATION}
        fps={CCTV_CMP_FPS}
        width={CCTV_CMP_WIDTH}
        height={CCTV_CMP_HEIGHT}
      />
      <Composition
        id="CctvKabelVsTanpaKabel-Scene5"
        component={Scene5KabelVsTanpaKabel}
        durationInFrames={CCTV_CMP_S5_DURATION}
        fps={CCTV_CMP_FPS}
        width={CCTV_CMP_WIDTH}
        height={CCTV_CMP_HEIGHT}
      />
      */}
      {/*
      <Composition
        id="CctvRekamanHilang-Scene1"
        component={Scene1RekamanHilang}
        durationInFrames={CCTV_HILANG_S1_DURATION}
        fps={CCTV_HILANG_FPS}
        width={CCTV_HILANG_WIDTH}
        height={CCTV_HILANG_HEIGHT}
      />
      <Composition
        id="CctvRekamanHilang-Scene2"
        component={Scene2RekamanHilang}
        durationInFrames={CCTV_HILANG_S2_DURATION}
        fps={CCTV_HILANG_FPS}
        width={CCTV_HILANG_WIDTH}
        height={CCTV_HILANG_HEIGHT}
      />
      <Composition
        id="CctvRekamanHilang-Scene3"
        component={Scene3RekamanHilang}
        durationInFrames={CCTV_HILANG_S3_DURATION}
        fps={CCTV_HILANG_FPS}
        width={CCTV_HILANG_WIDTH}
        height={CCTV_HILANG_HEIGHT}
      />
      <Composition
        id="CctvRekamanHilang-Scene4"
        component={Scene4RekamanHilang}
        durationInFrames={CCTV_HILANG_S4_DURATION}
        fps={CCTV_HILANG_FPS}
        width={CCTV_HILANG_WIDTH}
        height={CCTV_HILANG_HEIGHT}
      />
      <Composition
        id="CctvRekamanHilang-Scene5"
        component={Scene5RekamanHilang}
        durationInFrames={CCTV_HILANG_S5_DURATION}
        fps={CCTV_HILANG_FPS}
        width={CCTV_HILANG_WIDTH}
        height={CCTV_HILANG_HEIGHT}
      />
      <Composition
        id="CctvRekamanHilang-Full"
        component={RekamanCctvHilangFull}
        durationInFrames={CCTV_HILANG_FULL_DURATION}
        fps={CCTV_HILANG_FPS}
        width={CCTV_HILANG_WIDTH}
        height={CCTV_HILANG_HEIGHT}
      />
      <Composition
        id="RentalPsBooking-Scene1"
        component={Scene1RentalPsBooking}
        durationInFrames={RENTAL_PS_S1_DURATION}
        fps={RENTAL_PS_FPS}
        width={RENTAL_PS_WIDTH}
        height={RENTAL_PS_HEIGHT}
      />
      <Composition
        id="RentalPsBooking-Scene2"
        component={Scene2RentalPsBooking}
        durationInFrames={RENTAL_PS_S2_DURATION}
        fps={RENTAL_PS_FPS}
        width={RENTAL_PS_WIDTH}
        height={RENTAL_PS_HEIGHT}
      />
      <Composition
        id="RentalPsBooking-Scene3"
        component={Scene3RentalPsBooking}
        durationInFrames={RENTAL_PS_S3_DURATION}
        fps={RENTAL_PS_FPS}
        width={RENTAL_PS_WIDTH}
        height={RENTAL_PS_HEIGHT}
      />
      <Composition
        id="RentalPsBooking-Scene4"
        component={Scene4RentalPsBooking}
        durationInFrames={RENTAL_PS_S4_DURATION}
        fps={RENTAL_PS_FPS}
        width={RENTAL_PS_WIDTH}
        height={RENTAL_PS_HEIGHT}
      />
      <Composition
        id="RentalPsBooking-Scene5"
        component={Scene5RentalPsBooking}
        durationInFrames={RENTAL_PS_S5_DURATION}
        fps={RENTAL_PS_FPS}
        width={RENTAL_PS_WIDTH}
        height={RENTAL_PS_HEIGHT}
      />
      <Composition
        id="RentalPsBooking-Full"
        component={RentalPsBookingFull}
        durationInFrames={RENTAL_PS_FULL_DURATION}
        fps={RENTAL_PS_FPS}
        width={RENTAL_PS_WIDTH}
        height={RENTAL_PS_HEIGHT}
      />
      <Composition
        id="JagoNelitiMendeley-Scene1"
        component={Scene1MendeleyHook}
        durationInFrames={JAGONELITI_S1_DURATION}
        fps={JAGONELITI_FPS}
        width={JAGONELITI_WIDTH}
        height={JAGONELITI_HEIGHT}
      />
      <Composition
        id="JagoNelitiMendeley-Scene2"
        component={Scene2MendeleyInstall}
        durationInFrames={JAGONELITI_S2_DURATION}
        fps={JAGONELITI_FPS}
        width={JAGONELITI_WIDTH}
        height={JAGONELITI_HEIGHT}
      />
      <Composition
        id="JagoNelitiMendeley-Scene3"
        component={Scene3MendeleyAddEntry}
        durationInFrames={JAGONELITI_S3_DURATION}
        fps={JAGONELITI_FPS}
        width={JAGONELITI_WIDTH}
        height={JAGONELITI_HEIGHT}
      />
      <Composition
        id="JagoNelitiMendeley-Scene4"
        component={Scene4MendeleyCite}
        durationInFrames={JAGONELITI_S4_DURATION}
        fps={JAGONELITI_FPS}
        width={JAGONELITI_WIDTH}
        height={JAGONELITI_HEIGHT}
      />
      <Composition
        id="JagoNelitiMendeley-Scene5"
        component={Scene5MendeleyInsert}
        durationInFrames={JAGONELITI_S5_DURATION}
        fps={JAGONELITI_FPS}
        width={JAGONELITI_WIDTH}
        height={JAGONELITI_HEIGHT}
      />
      <Composition
        id="JagoNelitiMendeley-Scene6"
        component={Scene6MendeleyBibliography}
        durationInFrames={JAGONELITI_S6_DURATION}
        fps={JAGONELITI_FPS}
        width={JAGONELITI_WIDTH}
        height={JAGONELITI_HEIGHT}
      />
      <Composition
        id="JagoNelitiMendeley-Full"
        component={JagoNelitiMendeleyFull}
        durationInFrames={JAGONELITI_FULL_DURATION}
        fps={JAGONELITI_FPS}
        width={JAGONELITI_WIDTH}
        height={JAGONELITI_HEIGHT}
      />
      */}
      <Composition
        id="JadwalSholatMasjid-Scene1"
        component={Scene1JadwalSholatMasjid}
        durationInFrames={MASJID_S1_DURATION}
        fps={MASJID_FPS}
        width={MASJID_WIDTH}
        height={MASJID_HEIGHT}
      />
      <Composition
        id="JadwalSholatMasjid-Scene2"
        component={Scene2JadwalSholatMasjid}
        durationInFrames={MASJID_S2_DURATION}
        fps={MASJID_FPS}
        width={MASJID_WIDTH}
        height={MASJID_HEIGHT}
      />
      <Composition
        id="JadwalSholatMasjid-Scene3"
        component={Scene3JadwalSholatMasjid}
        durationInFrames={MASJID_S3_DURATION}
        fps={MASJID_FPS}
        width={MASJID_WIDTH}
        height={MASJID_HEIGHT}
      />
      <Composition
        id="JadwalSholatMasjid-Scene4"
        component={Scene4JadwalSholatMasjid}
        durationInFrames={MASJID_S4_DURATION}
        fps={MASJID_FPS}
        width={MASJID_WIDTH}
        height={MASJID_HEIGHT}
      />
      <Composition
        id="JadwalSholatMasjid-Scene5"
        component={Scene5JadwalSholatMasjid}
        durationInFrames={MASJID_S5_DURATION}
        fps={MASJID_FPS}
        width={MASJID_WIDTH}
        height={MASJID_HEIGHT}
      />
      <Composition
        id="JadwalSholatMasjid-Full"
        component={JadwalSholatMasjidFull}
        durationInFrames={MASJID_FULL_DURATION}
        fps={MASJID_FPS}
        width={MASJID_WIDTH}
        height={MASJID_HEIGHT}
      />
      {/* <MyComposition /> */}
    </>
  );
};
