const BUYER_RECIPIENT_ID = "1";
const SELLER_RECIPIENT_ID = "2";

function textField({
  anchor,
  recipient,
  label,
  width = 220,
  height = 18,
  required = false,
  x = 0,
  y = -4,
  lockedWhenPrefilled = true,
}) {
  return {
    type: "text",
    anchor,
    recipient,
    label,
    width,
    height,
    required,
    x,
    y,
    lockedWhenPrefilled,
  };
}

function signField({ anchor, recipient, label, x = 0, y = -8, required = true }) {
  return {
    type: "signHere",
    anchor,
    recipient,
    label,
    x,
    y,
    required,
  };
}

function dateSignedField({ anchor, recipient, label, x = 0, y = -6, required = true }) {
  return {
    type: "dateSigned",
    anchor,
    recipient,
    label,
    x,
    y,
    required,
  };
}

const FIELD_SPECS = [
  textField({
    anchor: "/ds_seller_business_address_summary/",
    recipient: "seller",
    label: "ds_seller_business_address_summary",
    width: 240,
    required: true,
  }),
  textField({
    anchor: "/ds_seller_phone_email/",
    recipient: "seller",
    label: "ds_seller_phone_email",
    width: 240,
    required: true,
  }),
  textField({
    anchor: "/ds_buyer_residence_address/",
    recipient: "buyer",
    label: "ds_buyer_residence_address",
    width: 240,
    required: true,
  }),
  textField({
    anchor: "/ds_buyer_installation_address/",
    recipient: "buyer",
    label: "ds_buyer_installation_address",
    width: 240,
    required: true,
  }),
  textField({
    anchor: "/ds_spa_make/",
    recipient: "seller",
    label: "ds_spa_make",
    width: 120,
    required: true,
  }),
  textField({
    anchor: "/ds_spa_model/",
    recipient: "seller",
    label: "ds_spa_model",
    width: 120,
    required: true,
  }),
  textField({
    anchor: "/ds_spa_serial/",
    recipient: "seller",
    label: "ds_spa_serial",
    width: 140,
    required: true,
  }),
  textField({
    anchor: "/ds_first_payment_due_date/",
    recipient: "seller",
    label: "ds_first_payment_due_date",
    width: 120,
    required: true,
  }),
  textField({
    anchor: "/ds_buyer_signature_address/",
    recipient: "buyer",
    label: "ds_buyer_signature_address",
    width: 240,
    required: true,
  }),
  signField({
    anchor: "/ds_buyer_signature/",
    recipient: "buyer",
    label: "ds_buyer_signature",
  }),
  dateSignedField({
    anchor: "/ds_buyer_signed_date/",
    recipient: "buyer",
    label: "ds_buyer_signed_date",
  }),
  textField({
    anchor: "/ds_buyer_delivery_email/",
    recipient: "buyer",
    label: "ds_buyer_delivery_email",
    width: 220,
    required: true,
  }),
  textField({
    anchor: "/ds_seller_signature_business_address/",
    recipient: "seller",
    label: "ds_seller_signature_business_address",
    width: 240,
    required: true,
  }),
  signField({
    anchor: "/ds_seller_signature/",
    recipient: "seller",
    label: "ds_seller_signature",
  }),
  textField({
    anchor: "/ds_seller_name_title/",
    recipient: "seller",
    label: "ds_seller_name_title",
    width: 220,
    required: true,
  }),
  dateSignedField({
    anchor: "/ds_seller_signed_date/",
    recipient: "seller",
    label: "ds_seller_signed_date",
  }),
  textField({
    anchor: "/ds_cancel_copy1_transaction_date/",
    recipient: "seller",
    label: "ds_cancel_copy1_transaction_date",
    width: 100,
    required: false,
  }),
  textField({
    anchor: "/ds_cancel_copy1_seller_address/",
    recipient: "seller",
    label: "ds_cancel_copy1_seller_address",
    width: 220,
    required: false,
  }),
  textField({
    anchor: "/ds_cancel_copy1_deadline/",
    recipient: "seller",
    label: "ds_cancel_copy1_deadline",
    width: 100,
    required: false,
  }),
  textField({
    anchor: "/ds_cancel_copy1_buyer_date/",
    recipient: "buyer",
    label: "ds_cancel_copy1_buyer_date",
    width: 100,
    required: false,
    lockedWhenPrefilled: false,
  }),
  textField({
    anchor: "/ds_cancel_copy1_buyer_signature/",
    recipient: "buyer",
    label: "ds_cancel_copy1_buyer_signature",
    width: 200,
    required: false,
    lockedWhenPrefilled: false,
  }),
  textField({
    anchor: "/ds_cancel_copy2_transaction_date/",
    recipient: "seller",
    label: "ds_cancel_copy2_transaction_date",
    width: 100,
    required: false,
  }),
  textField({
    anchor: "/ds_cancel_copy2_seller_address/",
    recipient: "seller",
    label: "ds_cancel_copy2_seller_address",
    width: 220,
    required: false,
  }),
  textField({
    anchor: "/ds_cancel_copy2_deadline/",
    recipient: "seller",
    label: "ds_cancel_copy2_deadline",
    width: 100,
    required: false,
  }),
  textField({
    anchor: "/ds_cancel_copy2_buyer_date/",
    recipient: "buyer",
    label: "ds_cancel_copy2_buyer_date",
    width: 100,
    required: false,
    lockedWhenPrefilled: false,
  }),
  textField({
    anchor: "/ds_cancel_copy2_buyer_signature/",
    recipient: "buyer",
    label: "ds_cancel_copy2_buyer_signature",
    width: 200,
    required: false,
    lockedWhenPrefilled: false,
  }),
];

module.exports = {
  BUYER_RECIPIENT_ID,
  SELLER_RECIPIENT_ID,
  FIELD_SPECS,
};
