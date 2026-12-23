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
import { Scene1WebVsIgWa } from "./videos/06-website-vs-igwa/Scene1WebVsIgWa";
import {
  FPS as WEB_IGWA_FPS,
  HEIGHT as WEB_IGWA_HEIGHT,
  S1_DURATION as WEB_IGWA_S1_DURATION,
  WIDTH as WEB_IGWA_WIDTH,
} from "./videos/06-website-vs-igwa/scene1Timeline";
import { Scene2WebVsIgWa } from "./videos/06-website-vs-igwa/Scene2WebVsIgWa";
import { S2_DURATION as WEB_IGWA_S2_DURATION } from "./videos/06-website-vs-igwa/scene2Timeline";
import { Scene3WebVsIgWa } from "./videos/06-website-vs-igwa/Scene3WebVsIgWa";
import { S3_DURATION as WEB_IGWA_S3_DURATION } from "./videos/06-website-vs-igwa/scene3Timeline";
import { Scene4WebVsIgWa } from "./videos/06-website-vs-igwa/Scene4WebVsIgWa";
import { S4_DURATION as WEB_IGWA_S4_DURATION } from "./videos/06-website-vs-igwa/scene4Timeline";
import { Scene5WebVsIgWa } from "./videos/06-website-vs-igwa/Scene5WebVsIgWa";
import { S5_DURATION as WEB_IGWA_S5_DURATION } from "./videos/06-website-vs-igwa/scene5Timeline";
import {
  WEB_IGWA_FULL_DURATION,
  WEB_IGWA_FULL_FPS,
  WEB_IGWA_FULL_HEIGHT,
  WEB_IGWA_FULL_WIDTH,
  WebsiteVsIgWaFull,
} from "./videos/06-website-vs-igwa/WebsiteVsIgWaFull";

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
      */}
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
      {/* <MyComposition /> */}
    </>
  );
};
