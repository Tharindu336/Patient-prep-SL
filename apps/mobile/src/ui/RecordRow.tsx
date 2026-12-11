import React from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Pencil, Trash2 } from "lucide-react-native";
import { spacing } from "../theme/spacing";
import { useAppTheme } from "../theme/themeStore";
import { IconButton } from "./IconButton";
import { Text } from "./Text";
import { warn } from "./haptics";

type Props = {
  leading: React.ReactNode;
  title: string;
  meta?: string;
  note?: string;
  onEdit: () => void;
  onDelete: () => void;
  deleteNoun: string;
  done?: boolean;
  onToggle?: () => void;
};

/** One saved record with edit/delete; delete always confirms. */
export function RecordRow({ leading, title, meta, note, onEdit, onDelete, deleteNoun, done, onToggle }: Props) {
  const { colors } = useAppTheme();

  function confirmDelete() {
    warn();
    Alert.alert(`Delete this ${deleteNoun}?`, `"${title}" will be removed from this device.`, [
      { text: "Keep", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onDelete }
    ]);
  }

  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {leading}
      <View style={styles.body}>
        <Text
          variant="subtitle"
          onPress={onToggle}
          style={[
            { fontWeight: "600" },
            done && { textDecorationLine: "line-through", color: colors.textMuted }
          ]}
        >
          {title}
        </Text>
        {meta ? (
          <Text variant="small" tone="muted">
            {meta}
          </Text>
        ) : null}
        {note ? (
          <Text variant="small" tone="faint" numberOfLines={2}>
            {note}
          </Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        <IconButton icon={<Pencil size={18} color={colors.primary} />} label={`Edit ${title}`} tone="tint" size={40} onPress={onEdit} />
        <IconButton icon={<Trash2 size={18} color={colors.alertRed} />} label={`Delete ${title}`} tone="danger" size={40} onPress={confirmDelete} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: spacing.radiusLg,
    borderWidth: 1
  },
  body: {
    flex: 1,
    gap: 2
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm
  }
});
