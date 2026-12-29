<!-- v0.3.1 | 2026-12-29 13:21 -03:00 | Codex (ChatGPT) | ha-airflow-card | Installation and usage -->

# Airflow Card and Advanced AC Card

Two Home Assistant dashboard cards in one HACS package. The compact Airflow Card shows vane positions and swing. The Advanced AC Card adds HVAC modes, target temperature, fan speed, presets and optional accessory controls.

[Current release v0.3.1](https://github.com/ceinmart/ha-airflow-card/releases/tag/v0.3.1) · [All releases](https://github.com/ceinmart/ha-airflow-card/releases) · [Changelog](CHANGELOG.md)

## Screenshots

Both cards rendered with example device data.

**Airflow Card**

![Airflow Card showing a fixed vertical position and horizontal swing](docs/images/airflow-card.png)

**Advanced AC Card**

![Advanced AC Card showing temperature, mode, fan speed and both airflow axes](docs/images/advanced-ac-card.png)

## Install and update

1. In HACS, open **Custom repositories** and add `https://github.com/ceinmart/ha-airflow-card` in the **Dashboard** category.
2. Download **Airflow Card and Advanced AC Card**. If your Lovelace resources are YAML-managed, add `/hacsfiles/ha-airflow-card/ha-airflow-card.js` as a JavaScript module.
3. Add each card using the manual card editor. HACS offers updates when a new release is published. Keep the same card type and entity configuration when updating.

## Airflow Card

```yaml
type: custom:ha-airflow-card
entity: climate.living_room
name: Living room airflow
```

Each axis uses the options exposed by its climate entity. Physical positions are drawn for known LG IR and SmartThinQ values. For another integration, provide its exact positional mode strings in their physical order through `vertical_positions` or `horizontal_positions`. Other available modes appear as buttons.

## Advanced AC Card

```yaml
type: custom:ha-advanced-ac-card
entity: climate.living_room
name: Living room
collapsible: true
mode_display: icon-text
jet: button.living_room_jet
ionizer: switch.living_room_ionizer
energy_limit: select.living_room_energy_limit
```

Set `mode_display` to `icon-text` (default), `icon`, or `text` for the HVAC mode buttons. Icon-only buttons keep their translated tooltip and accessible label.

Configure only accessory entities you have. The optional keys `jet`, `eco`, `ai`, `light`, and `beep` accept button entities. `ionizer` and `auto_clean` accept switch entities, and `energy_limit` accepts a select. Set `collapsible: false` to keep the controls visible at all screen widths. The header shows the operating mode and target temperature. In wide cards, HVAC controls and both airflow axes share one row. The controls stack as the available card width decreases. This version supports a single temperature setpoint.

The cards call Home Assistant climate services directly. An IR integration can report assumed state, which the cards label as such. The controls become disabled while the configured climate entity is unavailable.

## Release maintenance

Keep the JS filename and both custom card type names stable. Update the version in the source header, README and changelog, run `node --check ha-airflow-card.js`, validate the two cards, then create the matching GitHub release with the JS file attached.

## Optional manual sync (Advanced AC Card)

```yaml
type: custom:ha-advanced-ac-card
entity: climate.living_room_ir
sync_source: climate.living_room_smartthinq
official_source: climate.living_room_thinq
```

Use [LG Infrared Sync](https://github.com/ceinmart/ha-lg-infrared-sync) with one IR target and one SmartThinQ climate in the same area. Omit `sync_source` to hide sync controls. The button requires an available pair and the `lg_infrared.sync_state` action. It imports state without transmitting IR. The card never schedules polling. Only map the optional official source to the same physical unit. With integration v0.2.0+, a failed request can offer to use saved official data after confirmation.

The header shows import time. Green values match the last SmartThinQ import, blue matches saved official data, orange indicates an IR estimate and gray means unconfirmed. These comparisons do not guarantee the current physical state. A fractional target is kept until a temperature-dependent command. Choosing the lower integer for power or fan may send a separate temperature command first.
