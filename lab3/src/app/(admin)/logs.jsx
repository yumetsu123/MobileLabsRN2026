import { useCallback } from "react";
import { StyleSheet, Text, View, VirtualizedList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LogCard, { ITEM_LENGTH } from "../../components/LogCard";
import { useAdminData } from "../../context/AdminDataContext";

const getItem = (data, index) => data[index];
const getItemCount = (data) => data.length;
const keyExtractor = (item) => item.id;
const getItemLayout = (_, index) => ({
  length: ITEM_LENGTH,
  offset: ITEM_LENGTH * index,
  index,
});

export default function LogsScreen() {
  const insets = useSafeAreaInsets();
  const { logs } = useAdminData();

  const renderItem = useCallback(({ item }) => <LogCard item={item} />, []);

  return (
    <View style={styles.container}>
      <Text style={styles.counter}>Усього записів аудиту: {logs.length}</Text>

      <VirtualizedList
        data={logs}
        getItem={getItem}
        getItemCount={getItemCount}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 16,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  counter: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});