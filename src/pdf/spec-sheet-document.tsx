import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ElectronicDetail } from "@/config/catalog";
import type {
  SpecSheetElectronic,
  SpecSheetFrame,
  SpecSheetModel,
} from "./spec-sheet-model";
import { PDF_LABELS, bilingualText, type Bilingual } from "./labels";
import { PDF_FONT_FAMILY } from "./fonts";
import { PDF_COLORS } from "./theme";

const styles = StyleSheet.create({
  page: {
    paddingTop: 32,
    paddingBottom: 56,
    paddingHorizontal: 32,
    fontFamily: PDF_FONT_FAMILY,
    fontSize: 9,
    color: PDF_COLORS.foreground,
    backgroundColor: PDF_COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 10,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: PDF_COLORS.border,
  },
  brand: { fontSize: 18, fontWeight: 700, letterSpacing: 1 },
  title: { fontSize: 10, marginTop: 4, color: PDF_COLORS.mutedForeground },
  metaBox: { alignItems: "flex-end" },
  metaRow: { flexDirection: "row", marginBottom: 2 },
  metaLabel: { color: PDF_COLORS.mutedForeground, marginRight: 6 },
  metaValue: { fontWeight: 700 },
  intro: { marginTop: 6, color: PDF_COLORS.mutedForeground, lineHeight: 1.5 },
  section: { marginTop: 12 },
  sectionTitle: { fontSize: 11, fontWeight: 700, marginBottom: 6 },
  selectionBox: {
    borderWidth: 1,
    borderColor: PDF_COLORS.foreground,
    backgroundColor: PDF_COLORS.surface,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  selectionRow: { flexDirection: "row", marginBottom: 3 },
  selectionLabel: { width: "28%", color: PDF_COLORS.mutedForeground },
  selectionValue: { width: "72%", fontWeight: 700 },
  frameRow: {
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    paddingVertical: 5,
    paddingHorizontal: 6,
    marginBottom: 5,
  },
  frameRowSelected: {
    borderColor: PDF_COLORS.foreground,
    backgroundColor: PDF_COLORS.surface,
  },
  frameHead: { flexDirection: "row", alignItems: "baseline", marginBottom: 3 },
  frameModel: { fontSize: 10, fontWeight: 700, marginRight: 6 },
  frameName: { fontSize: 8.5, color: PDF_COLORS.mutedForeground },
  fieldGrid: { flexDirection: "row", flexWrap: "wrap" },
  field: { width: "33.33%", paddingRight: 6, marginBottom: 3 },
  fieldLabel: { fontSize: 6.5, color: PDF_COLORS.mutedForeground },
  fieldValue: { fontSize: 8 },
  electronicRow: {
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    backgroundColor: PDF_COLORS.surface,
    paddingVertical: 5,
    paddingHorizontal: 6,
    marginBottom: 5,
  },
  detailBlock: { marginTop: 2 },
  detailGroup: { marginBottom: 4 },
  detailTitle: { fontSize: 8, fontWeight: 700, marginBottom: 2 },
  detailLine: { fontSize: 8, lineHeight: 1.4, marginBottom: 1 },
  detailNote: { fontSize: 6.5, color: PDF_COLORS.mutedForeground, marginTop: 2 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap" },
  chipItem: {
    width: "50%",
    paddingVertical: 2,
    paddingRight: 8,
    fontWeight: 700,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 32,
    right: 32,
    borderTopWidth: 1,
    borderTopColor: PDF_COLORS.border,
    paddingTop: 6,
  },
  disclaimer: { fontSize: 7, color: PDF_COLORS.mutedForeground },
  footerBrand: { fontSize: 7, color: PDF_COLORS.mutedForeground, marginTop: 2 },
});

type FrameField = { key: string; label: Bilingual; value: string };

function frameFields(frame: SpecSheetFrame): FrameField[] {
  return [
    { key: "heightRange", label: PDF_LABELS.heightRange, value: frame.heightRangeText },
    { key: "stroke", label: PDF_LABELS.stroke, value: frame.strokeText },
    { key: "speed", label: PDF_LABELS.speed, value: frame.speedText },
    { key: "maxLoad", label: PDF_LABELS.maxLoad, value: frame.maxLoadText },
    { key: "noise", label: PDF_LABELS.noise, value: frame.noiseText },
    { key: "power", label: PDF_LABELS.power, value: frame.powerText },
    { key: "frameRange", label: PDF_LABELS.frameRange, value: frame.frameRangeText },
    { key: "topRange", label: PDF_LABELS.topRange, value: frame.topRangeText },
  ];
}

function HeaderMeta({ label, value }: { label: Bilingual; value: string }) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{bilingualText(label)}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

function ElectronicDetailBlock({ detail }: { detail: ElectronicDetail }) {
  return (
    <View style={styles.detailBlock}>
      {detail.summary.length > 0 && (
        <View style={styles.detailGroup}>
          {detail.summary.map((line, index) => (
            <Text key={`summary-${index}`} style={styles.detailLine}>
              {line}
            </Text>
          ))}
        </View>
      )}
      {detail.specs.length > 0 && (
        <View style={styles.detailGroup}>
          <Text style={styles.detailTitle}>{bilingualText(PDF_LABELS.specsTitle)}</Text>
          <View style={styles.fieldGrid}>
            {detail.specs.map((spec, index) => (
              <View key={`spec-${spec.label}-${index}`} style={styles.field}>
                <Text style={styles.fieldLabel}>{spec.label}</Text>
                <Text style={styles.fieldValue}>{spec.value}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      {detail.description.length > 0 && (
        <View style={styles.detailGroup}>
          <Text style={styles.detailTitle}>
            {bilingualText(PDF_LABELS.descriptionTitle)}
          </Text>
          {detail.description.map((line, index) => (
            <Text key={`desc-${index}`} style={styles.detailLine}>
              {line}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

function ElectronicRow({ item }: { item: SpecSheetElectronic }) {
  return (
    <View style={styles.electronicRow}>
      <View style={styles.frameHead}>
        <Text style={styles.frameModel}>{item.label.zh}</Text>
        <Text style={styles.frameName}>{item.label.en}</Text>
      </View>
      {item.detail === null ? (
        <Text style={styles.detailLine}>{bilingualText(PDF_LABELS.noDetail)}</Text>
      ) : (
        <ElectronicDetailBlock detail={item.detail} />
      )}
      <Text style={styles.detailNote}>{bilingualText(PDF_LABELS.electronicSource)}</Text>
    </View>
  );
}

export function SpecSheetDocument({ model }: { model: SpecSheetModel }) {
  return (
    <Document title={`${model.brand} ${model.title.zh}`} author={model.brand}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>{model.brand}</Text>
            <Text style={styles.title}>{bilingualText(model.title)}</Text>
          </View>
          <View style={styles.metaBox}>
            <HeaderMeta label={PDF_LABELS.generatedAt} value={model.generatedAt} />
          </View>
        </View>

        <Text style={styles.intro}>{bilingualText(model.intro)}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {bilingualText(PDF_LABELS.selectionTitle)}
          </Text>
          <View style={styles.selectionBox}>
            {model.selectionRows.map((row) => (
              <View key={row.key} style={styles.selectionRow}>
                <Text style={styles.selectionLabel}>{bilingualText(row.label)}</Text>
                <Text style={styles.selectionValue}>{bilingualText(row.value)}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{bilingualText(PDF_LABELS.frameTitle)}</Text>
          <View style={[styles.frameRow, styles.frameRowSelected]} wrap={false}>
            <View style={styles.frameHead}>
              <Text style={styles.frameModel}>{model.frame.model}</Text>
              <Text style={styles.frameName}>{bilingualText(model.frame.label)}</Text>
            </View>
            <View style={styles.fieldGrid}>
              {frameFields(model.frame).map((field) => (
                <View key={field.key} style={styles.field}>
                  <Text style={styles.fieldLabel}>{bilingualText(field.label)}</Text>
                  <Text style={styles.fieldValue}>{field.value}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {bilingualText(PDF_LABELS.controllerTitle)}
          </Text>
          {model.controller === null ? (
            <Text style={styles.detailLine}>
              {bilingualText(PDF_LABELS.manualElectronics)}
            </Text>
          ) : (
            <ElectronicRow item={model.controller} />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {bilingualText(PDF_LABELS.handsetTitle)}
          </Text>
          {model.handset === null ? (
            <Text style={styles.detailLine}>
              {bilingualText(PDF_LABELS.manualElectronics)}
            </Text>
          ) : (
            <ElectronicRow item={model.handset} />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {bilingualText(PDF_LABELS.accessoryTitle)}
          </Text>
          {model.accessories.length === 0 ? (
            <Text style={styles.detailLine}>
              {bilingualText(PDF_LABELS.noneSelected)}
            </Text>
          ) : (
            <View style={styles.chipWrap}>
              {model.accessories.map((item) => (
                <Text key={item.id} style={styles.chipItem}>
                  {bilingualText(item.label)}
                </Text>
              ))}
            </View>
          )}
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.disclaimer}>{bilingualText(model.disclaimer)}</Text>
          <Text style={styles.footerBrand}>{model.brand}</Text>
        </View>
      </Page>
    </Document>
  );
}
