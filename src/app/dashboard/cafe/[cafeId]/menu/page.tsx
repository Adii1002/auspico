'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isSpecial: boolean;
  isActive: boolean;
  categoryId: string;
}

interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  items: MenuItem[];
}

interface PageProps {
  params: Promise<{
    cafeId: string;
  }>;
}

export default function MenuManagementPage({ params: paramsPromise }: PageProps) {
  const params = use(paramsPromise);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [saving, setSaving] = useState(false);

  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    isVegetarian: false,
    isVegan: false,
    isSpicy: false,
    isFeatured: false,
    isTrending: false,
    isSpecial: false,
    categoryId: '',
  });

  useEffect(() => {
    fetchMenu();
  }, [params.cafeId]);

  const fetchMenu = async () => {
    try {
      const res = await fetch(`/api/owner/cafes/${params.cafeId}/menu`);
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
        if (data.data.length > 0 && !selectedCategory) {
          setSelectedCategory(data.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCategory = async () => {
    setSaving(true);
    try {
      const url = editingCategory
        ? `/api/owner/cafes/${params.cafeId}/menu/categories/${editingCategory.id}`
        : `/api/owner/cafes/${params.cafeId}/menu/categories`;
      
      const res = await fetch(url, {
        method: editingCategory ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm),
      });

      if (res.ok) {
        await fetchMenu();
        setShowCategoryModal(false);
        setCategoryForm({ name: '', description: '' });
        setEditingCategory(null);
      }
    } catch (error) {
      console.error('Error saving category:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveItem = async () => {
    setSaving(true);
    try {
      const url = editingItem
        ? `/api/owner/cafes/${params.cafeId}/menu/items/${editingItem.id}`
        : `/api/owner/cafes/${params.cafeId}/menu/items`;
      
      const res = await fetch(url, {
        method: editingItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...itemForm,
          price: parseFloat(itemForm.price),
          categoryId: itemForm.categoryId || selectedCategory,
        }),
      });

      if (res.ok) {
        await fetchMenu();
        setShowItemModal(false);
        resetItemForm();
        setEditingItem(null);
      }
    } catch (error) {
      console.error('Error saving item:', error);
    } finally {
      setSaving(false);
    }
  };

  const resetItemForm = () => {
    setItemForm({
      name: '',
      description: '',
      price: '',
      imageUrl: '',
      isVegetarian: false,
      isVegan: false,
      isSpicy: false,
      isFeatured: false,
      isTrending: false,
      isSpecial: false,
      categoryId: '',
    });
  };

  const openEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      imageUrl: item.imageUrl || '',
      isVegetarian: item.isVegetarian,
      isVegan: item.isVegan,
      isSpicy: item.isSpicy,
      isFeatured: item.isFeatured,
      isTrending: item.isTrending,
      isSpecial: item.isSpecial,
      categoryId: item.categoryId,
    });
    setShowItemModal(true);
  };

  const currentCategory = categories.find((c) => c.id === selectedCategory);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/dashboard/cafe/${params.cafeId}`} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Menu Manager</h1>
                <p className="text-gray-500 text-sm">Add, edit, and organize your menu items</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowCategoryModal(true)}>
                + Add Category
              </Button>
              <Button onClick={() => { resetItemForm(); setShowItemModal(true); }}>
                + Add Item
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {categories.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">📋</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">No Menu Items Yet</h2>
              <p className="text-gray-600 mb-6">Start by adding a category, then add items to it.</p>
              <Button onClick={() => setShowCategoryModal(true)}>
                + Add Your First Category
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-4 gap-8">
            {/* Categories Sidebar */}
            <div className="md:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Categories</CardTitle>
                </CardHeader>
                <CardContent className="p-2">
                  <div className="space-y-1">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-between ${
                          selectedCategory === category.id
                            ? 'bg-red-600 text-white shadow-md'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span>{category.name}</span>
                        <span className={`text-sm ${selectedCategory === category.id ? 'text-white/70' : 'text-gray-400'}`}>
                          {category.items.length}
                        </span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Items Grid */}
            <div className="md:col-span-3">
              {currentCategory && (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">{currentCategory.name}</h2>
                    <Button variant="ghost" size="sm" onClick={() => {
                      setEditingCategory(currentCategory);
                      setCategoryForm({ name: currentCategory.name, description: currentCategory.description || '' });
                      setShowCategoryModal(true);
                    }}>
                      Edit Category
                    </Button>
                  </div>

                  {currentCategory.items.length === 0 ? (
                    <Card className="text-center py-12">
                      <CardContent>
                        <p className="text-gray-600 mb-4">No items in this category yet.</p>
                        <Button onClick={() => { resetItemForm(); setShowItemModal(true); }}>
                          + Add Item
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {currentCategory.items.map((item) => (
                        <Card key={item.id} hover className="overflow-hidden">
                          <div className="h-40 bg-gray-100 relative">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-4xl">🍽️</div>
                            )}
                            {!item.isActive && (
                              <div className="absolute top-2 left-2">
                                <Badge variant="error">Inactive</Badge>
                              </div>
                            )}
                          </div>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-bold text-gray-900">{item.name}</h3>
                              <span className="text-lg font-bold text-red-600">₹{item.price.toFixed(0)}</span>
                            </div>
                            {item.description && (
                              <p className="text-gray-500 text-sm mb-3 line-clamp-2">{item.description}</p>
                            )}
                            <div className="flex flex-wrap gap-1 mb-3">
                              {item.isVegetarian && <span className="text-sm">🥬</span>}
                              {item.isVegan && <span className="text-sm">🌱</span>}
                              {item.isSpicy && <span className="text-sm">🌶️</span>}
                              {item.isFeatured && <Badge variant="warning" size="sm">Featured</Badge>}
                              {item.isTrending && <Badge variant="error" size="sm">Trending</Badge>}
                            </div>
                            <Button variant="outline" size="sm" className="w-full" onClick={() => openEditItem(item)}>
                              Edit Item
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Category Modal */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => { setShowCategoryModal(false); setEditingCategory(null); setCategoryForm({ name: '', description: '' }); }}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
      >
        <div className="p-6 space-y-4">
          <Input
            label="Category Name"
            value={categoryForm.name}
            onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
            placeholder="e.g., Appetizers, Main Course, Desserts"
          />
          <Textarea
            label="Description (Optional)"
            value={categoryForm.description}
            onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
            placeholder="Brief description of this category"
            rows={3}
          />
          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowCategoryModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSaveCategory} isLoading={saving}>
              {editingCategory ? 'Update' : 'Add'} Category
            </Button>
          </div>
        </div>
      </Modal>

      {/* Item Modal */}
      <Modal
        isOpen={showItemModal}
        onClose={() => { setShowItemModal(false); setEditingItem(null); resetItemForm(); }}
        title={editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
        size="lg"
      >
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Item Name"
              value={itemForm.name}
              onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
              placeholder="e.g., Margherita Pizza"
            />
            <Input
              label="Price (₹)"
              type="number"
              step="1"
              value={itemForm.price}
              onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
              placeholder="0.00"
            />
          </div>
          
          <Textarea
            label="Description"
            value={itemForm.description}
            onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
            placeholder="Describe this dish..."
            rows={3}
          />
          
          <Input
            label="Image URL"
            value={itemForm.imageUrl}
            onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
            placeholder="https://..."
          />

          {!editingItem && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={itemForm.categoryId || selectedCategory || ''}
                onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Dietary & Tags</label>
            <div className="flex flex-wrap gap-3">
              {[
                { key: 'isVegetarian', label: '🥬 Vegetarian' },
                { key: 'isVegan', label: '🌱 Vegan' },
                { key: 'isSpicy', label: '🌶️ Spicy' },
                { key: 'isFeatured', label: '⭐ Featured' },
                { key: 'isTrending', label: '🔥 Trending' },
                { key: 'isSpecial', label: '✨ Special' },
              ].map((tag) => (
                <button
                  key={tag.key}
                  type="button"
                  onClick={() => setItemForm({ ...itemForm, [tag.key]: !itemForm[tag.key as keyof typeof itemForm] })}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    itemForm[tag.key as keyof typeof itemForm]
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button variant="outline" className="flex-1" onClick={() => setShowItemModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSaveItem} isLoading={saving}>
              {editingItem ? 'Update' : 'Add'} Item
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
