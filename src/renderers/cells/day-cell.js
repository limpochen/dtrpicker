/**
 * DayCell — day cell.
 * Columns 2-8, 7 per row. Includes selected/today/range state markers.
 * @extends Cell
 */
import Cell from './cell.js';
import { DIM } from '../../config/dimensions.js';

/** Today bar top offset, as a ratio of the cell height (0.6 = 60%). */
const TODAY_BAR_TOP_RATIO = 0.6;

/** Today bar width, as a ratio of the cell width (0.8 = 80%). */
const TODAY_BAR_WIDTH_RATIO = 0.8;

class DayCell extends Cell {
  /**
   * @param {Object} cfg
   * @param {Date}   cfg.date - Date object
   * @param {string} cfg.dateStr - "YYYY-MM-DD"
   * @param {number} cfg.dayNum - day number
   * @param {boolean} cfg.isToday - whether it is today
   */
  constructor(cfg) {
    super(cfg);
    this.type = 'day';
    this.date = cfg.date;
    this.dateStr = cfg.dateStr;
    this.dayNum = cfg.dayNum;
    this.isToday = cfg.isToday;
    /** @type {boolean} Whether it is within the selected range. */
    this.isInRange = false;
    /** @type {string|null} 'start' | 'end' | null */
    this.role = null;
  }

  get textWeight() { return (this.role || this.isToday) ? '700' : '500'; }
  // Text color priority: selected > weekend title > weekend > default
  get textColor() {
    if (this.role) return this.picker.options.selectedTextColor;
    const isWeekend = this.date.day === 0 || this.date.day === 6;
    if (isWeekend) return this.picker.options.textColorWeekend;
    return this.picker.options.textColor;
  }

  /**
   * Set the start/end role and range state, then re-render.
   * @param {string|null} role - 'start' | 'end' | null
   * @param {boolean} inRange - whether it is within the selected range
   */
  setRangeState(role, inRange) {
    this.role = role;
    this.isInRange = inRange;
  }

  /** Draw the start/end selected color block. */
  _drawSelectedState() {
    if (!this.role) return;
    const cls = this.role === 'start' ? 'dtrpicker-range-start-cell' : 'dtrpicker-range-end-cell';
    this._createRect(this.x, this.y, this.w, this.h, {
      fill: this.picker.options.selectedColor,
      'class': cls,
    });
  }

  /** Draw the 2px bar at the bottom of the range middle section. */
  _drawRangeLine() {
    if (!this.isInRange || this.role) return;
    this._createRect(this.x, this.y + this.h - 2, this.w, 2, {
      fill: this.picker.options.selectedColor,
      'class': 'dtrpicker-range-line',
    });
  }

  /** Draw the today bar below the day number, centered horizontally. */
  _drawTodayBar() {
    if (!this.isToday) return;
    const barW = this.w * TODAY_BAR_WIDTH_RATIO;
    const barX = this.x + (this.w - barW) / 2;
    const barY = this.y + this.h * TODAY_BAR_TOP_RATIO;
    this._createRect(barX, barY, barW, this.picker.options.todayBarHeight, {
      fill: this.picker.options.todayBarColor,
      'class': 'dtrpicker-today-cell',
    });
  }

  /** Draw the day number. */
  _drawText() {
    const attrs = {
      fill: this.textColor,
      stroke: this.role
        ? this.picker.options.selectedTextStrokeColor
        : this.picker.options.textStrokeColor,
      'stroke-width': DIM.TEXT_STROKE_WIDTH,
      'font-size': this.textSize,
      'font-weight': this.textWeight,
      'class': 'dtrpicker-day-text',
      'data-date': this.dateStr,
    };
    const text = this._createText(this.x + this.w / 2, this.y + this.h / 2, this.dayNum, attrs);
    // Draw the stroke first so the glyph interior stays crisp.
    text.setAttribute('paint-order', 'stroke');
    text.style.pointerEvents = 'none';
  }

  render() {
    this.bgColor = this._cellColor(this.date.month);
    super.render();
    this._drawSelectedState();
    this._drawRangeLine();
    this._drawTodayBar();
    this._drawText();
    this._createHitRect({ 'data-date': this.dateStr, 'class': 'dtrpicker-day-hit' });
  }
}

export default DayCell;
