import type { ConfigurableListProps } from '~/components/configurable-list/ConfigurableList';
import type { SocialNetworkFormItem } from '~/constants/contacts';
import type { IconPickerMenuProps } from '~/shared/components/icon-picker-menu/IconPickerMenu';
import type { IconTextFieldProps } from '~/shared/components/icon-text-field/IconTextField';

export const SOCIAL_NETWORK_ADD_LABEL = 'Додати посилання';
export const SOCIAL_NETWORK_UPDATE_LABEL = 'update';
export const SOCIAL_NETWORK_DELETE_LABEL = 'delete';
export const SOCIAL_NETWORK_ICON_LABEL = 'choose icon';
export const SOCIAL_NETWORK_FIELD_LABEL = 'URL';
export const SOCIAL_NETWORK_SELECT_PREFIX = 'select-';
export const SOCIAL_NETWORK_SELECT_WITHOUT_ANCHOR_LABEL = 'select-without-anchor';

export const MockIconTextField = ({ icon, value, onChange, onIconClick, onBlur }: IconTextFieldProps) => (
  <div>
    {icon && <span data-testid="selected-network-icon" />}
    <button onClick={onIconClick}>choose icon</button>
    <input
      aria-label={SOCIAL_NETWORK_FIELD_LABEL}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
    />
  </div>
);

export const MockConfigurableList = ({
  items,
  onCreate,
  onChange,
  onDelete,
  renderItem,
  addBtnLabel,
  showAddButton = true,
  addButtonDisabled,
  addButtonMessage
}: ConfigurableListProps<SocialNetworkFormItem>) => (
  <div>
    {items.map((item, index) => (
      <div key={item.id} data-testid={`social-${item.id}`}>
        {renderItem({
          item,
          onChange: (updatedItem) => onChange(updatedItem),
          onDelete: () => onDelete(item.id),
          index
        })}
        <button onClick={() => onDelete(item.id)}>{`${SOCIAL_NETWORK_DELETE_LABEL}-${item.id}`}</button>
        <button
          onClick={() => onChange({ ...item, link: 'https://updated.example' })}
        >{`${SOCIAL_NETWORK_UPDATE_LABEL}-${item.id}`}</button>
      </div>
    ))}
    {showAddButton && (
      <>
        <button disabled={addButtonDisabled} onClick={onCreate}>
          {addBtnLabel}
        </button>
        {addButtonMessage && <div role="status">{addButtonMessage}</div>}
      </>
    )}
  </div>
);

type MockIconPickerOption = { value: string };

export const MockIconPickerMenu = ({
  anchorEl,
  options,
  getOptionKey,
  getOptionIcon,
  onClose,
  onSelect
}: IconPickerMenuProps<MockIconPickerOption>) => (
  <>
    <button onClick={() => onSelect(options[0])}>{SOCIAL_NETWORK_SELECT_WITHOUT_ANCHOR_LABEL}</button>
    {anchorEl ? (
      <div data-testid="icon-picker">
        {options.map((option) => {
          getOptionIcon(option);
          return (
            <div key={getOptionKey(option)}>
              <button onClick={() => onSelect(option)}>{`${SOCIAL_NETWORK_SELECT_PREFIX}${option.value}`}</button>
            </div>
          );
        })}
        <button onClick={onClose}>close menu</button>
      </div>
    ) : null}
  </>
);
