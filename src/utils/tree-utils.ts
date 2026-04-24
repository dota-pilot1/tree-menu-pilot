import { MenuRecord, MenuItem } from "../types/menu";

/**
 * Converts a flat list of menu records into a hierarchical tree structure.
 * Sorts by display_order at each level.
 */
export function buildMenuTree(records: MenuRecord[]): MenuItem[] {
  const map = new Map<number, MenuItem>();
  const roots: MenuItem[] = [];

  // Initialize map with all records and empty children arrays
  records.forEach((record) => {
    map.set(record.id, { ...record, children: [] });
  });

  // Build hierarchy
  map.forEach((item) => {
    if (item.parent_id === null) {
      roots.push(item);
    } else {
      const parent = map.get(item.parent_id);
      if (parent) {
        parent.children?.push(item);
      } else {
        // Handle orphaned items as roots
        roots.push(item);
      }
    }
  });

  // Sort each level by display_order
  const sortByOrder = (items: MenuItem[]) => {
    items.sort((a, b) => a.display_order - b.display_order);
    items.forEach((item) => {
      if (item.children && item.children.length > 0) {
        sortByOrder(item.children);
      }
    });
  };

  sortByOrder(roots);
  return roots;
}
