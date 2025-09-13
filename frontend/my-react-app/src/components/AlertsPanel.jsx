import React, { useState } from 'react';
import { Bell, Plus, Edit, Trash2, Check, CheckCircle, XCircle, List } from 'lucide-react';
import { Card, CardHeader, CardContent, Button, Modal, Input, Select, Textarea, Checkbox, Badge, TabNavigation, Tooltip, LoadingSpinner } from './UIComponents';
import { useAlerts } from '../hooks/useAlerts';

const AlertsPanel = () => {
  const { alertsData, loading, createAlert, deleteAlert, toggleAlert } = useAlerts();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const [newAlert, setNewAlert] = useState({ 
    type: 'price_above', 
    value: '', 
    chain: 'Ethereum',
    name: '',
    description: '',
    conditions: []
  });

  const handleCreateAlert = async () => {
    if (!newAlert.value || !newAlert.name) return;
    await createAlert({ 
      ...newAlert, 
      value: parseFloat(newAlert.value), 
      active: true 
    });
    setNewAlert({ type: 'price_above', value: '', chain: 'Ethereum', name: '', description: '', conditions: [] });
    setShowModal(false);
  };

  const tabs = [
    { id: 'active', label: 'Active Alerts', icon: Bell, count: alertsData.filter(a => a.active).length },
    { id: 'triggered', label: 'Recently Triggered', icon: CheckCircle, count: alertsData.filter(a => a.triggered).length },
    { id: 'inactive', label: 'Inactive', icon: XCircle, count: alertsData.filter(a => !a.active).length },
    { id: 'all', label: 'All Alerts', icon: List, count: alertsData.length }
  ];

  const filteredAlerts = alertsData.filter(alert => {
    switch (activeTab) {
      case 'active': return alert.active;
      case 'triggered': return alert.triggered;
      case 'inactive': return !alert.active;
      default: return true;
    }
  });

  const alertTypeOptions = [
    { value: 'price_above', label: 'Price Above Threshold' },
    { value: 'price_below', label: 'Price Below Threshold' },
    { value: 'price_change', label: 'Price Change Percentage' },
    { value: 'congestion', label: 'Network Congestion' },
    { value: 'volume_spike', label: 'Volume Spike' },
    { value: 'mev_activity', label: 'MEV Activity Alert' }
  ];

  const chainOptions = [
    { value: 'Ethereum', label: 'Ethereum' },
    { value: 'Polygon', label: 'Polygon' },
    { value: 'BSC', label: 'BSC' },
    { value: 'Arbitrum', label: 'Arbitrum' },
    { value: 'Optimism', label: 'Optimism' },
    { value: 'Avalanche', label: 'Avalanche' }
  ];

  const conditionOptions = [
    { id: 'weekdays_only', label: 'Weekdays Only' },
    { id: 'business_hours', label: 'Business Hours' },
    { id: 'exclude_weekends', label: 'Exclude Weekends' },
    { id: 'high_priority', label: 'High Priority' },
    { id: 'any_time', label: 'Any Time' },
    { id: 'market_hours', label: 'Market Hours' }
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Bell size={20} />
                Alert Management System
              </h3>
              <p className="text-sm text-gray-500 mt-1">Advanced notification and monitoring</p>
            </div>
            <Button onClick={() => setShowModal(true)} icon={Plus}>
              Create Advanced Alert
            </Button>
          </div>
          <div className="mt-4">
            <TabNavigation 
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-12">
              <Bell size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 mb-2">No alerts in this category</p>
              <p className="text-sm text-gray-400 mb-4">Create your first alert to get started</p>
              <Button onClick={() => setShowModal(true)} icon={Plus}>
                Create Alert
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map(alert => (
                <div key={alert.id} className={`border-2 rounded-xl p-6 transition-all ${
                  alert.active ? 'border-blue-200 bg-blue-50' : 
                  alert.triggered ? 'border-green-200 bg-green-50' : 
                  'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <button
                          onClick={() => toggleAlert(alert.id)}
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                            alert.active ? 'bg-blue-500 border-blue-500' : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {alert.active && <Check size={12} className="text-white" />}
                        </button>
                        <h4 className="font-semibold text-gray-900">{alert.name}</h4>
                        <div className="flex gap-2">
                          {alert.triggered && <Badge variant="success" size="sm">Triggered</Badge>}
                          <Badge variant="info" size="sm">{alert.chain}</Badge>
                          <Badge variant="purple" size="sm">{alert.type.replace('_', ' ')}</Badge>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Trigger Value</p>
                          <p className="font-semibold">{alert.value} {alert.type.includes('price') ? 'gwei' : '%'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Trigger Count</p>
                          <p className="font-semibold">{alert.triggerCount} times</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Last Triggered</p>
                          <p className="font-semibold">
                            {alert.lastTriggered ? new Date(alert.lastTriggered).toLocaleDateString() : 'Never'}
                          </p>
                        </div>
                      </div>
                      
                      {alert.conditions && alert.conditions.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs text-gray-500 mb-1">Conditions:</p>
                          <div className="flex flex-wrap gap-1">
                            {alert.conditions.map((condition, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs">
                                {condition.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <Tooltip content="Edit Alert">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Edit size={16} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Delete Alert">
                        <button
                          onClick={() => deleteAlert(alert.id)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Advanced Alert" size="lg">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Alert Name"
              value={newAlert.name}
              onChange={(e) => setNewAlert({ ...newAlert, name: e.target.value })}
              placeholder="My Gas Alert"
              required
            />
            
            <Select
              label="Alert Type"
              value={newAlert.type}
              onChange={(e) => setNewAlert({ ...newAlert, type: e.target.value })}
              options={alertTypeOptions}
              required
            />
          </div>
          
          <Textarea
            label="Description"
            value={newAlert.description}
            onChange={(e) => setNewAlert({ ...newAlert, description: e.target.value })}
            placeholder="Describe when this alert should trigger..."
            rows={3}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={newAlert.type.includes('price') ? 'Price Threshold' : 'Trigger Value'}
              type="number"
              value={newAlert.value}
              onChange={(e) => setNewAlert({ ...newAlert, value: e.target.value })}
              placeholder={newAlert.type.includes('price') ? '25.00' : '15'}
              required
            />
            
            <Select
              label="Blockchain"
              value={newAlert.chain}
              onChange={(e) => setNewAlert({ ...newAlert, chain: e.target.value })}
              options={chainOptions}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Alert Conditions</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {conditionOptions.map(condition => (
                <Checkbox
                  key={condition.id}
                  label={condition.label}
                  checked={newAlert.conditions.includes(condition.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setNewAlert({
                        ...newAlert,
                        conditions: [...newAlert.conditions, condition.id]
                      });
                    } else {
                      setNewAlert({
                        ...newAlert,
                        conditions: newAlert.conditions.filter(c => c !== condition.id)
                      });
                    }
                  }}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                />
              ))}
            </div>
          </div>
          
          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <Button onClick={handleCreateAlert} className="flex-1" icon={Plus}>
              Create Alert
            </Button>
            <Button onClick={() => setShowModal(false)} variant="secondary">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default AlertsPanel;